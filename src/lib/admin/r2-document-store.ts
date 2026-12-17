import "server-only";
import { randomUUID } from "node:crypto";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { validatePdfUpload } from "./document-validation";
import type { RequireAdmin } from "./content-service";

export type StoredDocument = {
  key: string;
  mimeType: "application/pdf";
  bytes: number;
};
export interface PrivateDocumentStore {
  uploadPdf(file: Blob): Promise<StoredDocument>;
  getPreviewUrl(key: string): Promise<string>;
  delete?(key: string): Promise<void>;
}

/** Private R2 objects only. Persist returned metadata before exposing any object. */
export class R2DocumentStore implements PrivateDocumentStore {
  constructor(
    private readonly client: S3Client,
    private readonly bucket: string,
    private readonly authorize: RequireAdmin,
  ) {
    if (!/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/.test(bucket))
      throw new Error("Invalid R2 bucket name.");
  }

  async uploadPdf(file: Blob): Promise<StoredDocument> {
    await this.authorize();
    await validatePdfUpload(file);
    const key = `private/documents/${randomUUID()}.pdf`;
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: Buffer.from(await file.arrayBuffer()),
        ContentType: "application/pdf",
        ContentDisposition: "attachment",
      }),
    );
    return { key, mimeType: "application/pdf", bytes: file.size };
  }

  async prepareUpload(bytes: number) {
    await this.authorize();
    if (!Number.isSafeInteger(bytes) || bytes < 8 || bytes > 100 * 1024 * 1024) throw new Error("Choose a PDF up to 100 MiB.");
    const id = randomUUID();
    const key = `private/documents/${id}.pdf`;
    const url = await getSignedUrl(this.client, new PutObjectCommand({
      Bucket: this.bucket, Key: key, ContentType: "application/pdf", ContentDisposition: "attachment",
    }), { expiresIn: 900 });
    return { id, url };
  }

  async inspectUpload(id: string) {
    await this.authorize();
    if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Invalid document.");
    const key = `private/documents/${id}.pdf`;
    const meta = await this.client.send(new HeadObjectCommand({ Bucket: this.bucket, Key: key }));
    if (!meta.ContentLength || meta.ContentLength > 100 * 1024 * 1024 || meta.ContentType !== "application/pdf") throw new Error("Invalid PDF upload.");
    const header = await this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: key, Range: "bytes=0-4" }));
    if (await header.Body?.transformToString() !== "%PDF-") throw new Error("File is not a PDF.");
    return { key, bytes: meta.ContentLength };
  }

  async getPreviewUrl(key: string): Promise<string> {
    await this.authorize();
    if (!/^private\/documents\/[0-9a-f-]{36}\.pdf$/.test(key))
      throw new Error("Invalid document key.");
    return getSignedUrl(
      this.client,
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
        ResponseContentType: "application/pdf",
        ResponseContentDisposition: "inline",
      }),
      { expiresIn: 60 },
    );
  }

  async delete(key: string): Promise<void> {
    await this.authorize();
    if (!/^private\/documents\/[0-9a-f-]{36}\.pdf$/i.test(key))
      throw new Error("Invalid document key.");
    await this.client.send(
      new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
    );
  }
}

export function createR2DocumentStore(
  authorize: RequireAdmin,
): R2DocumentStore {
  const {
    R2_ACCOUNT_ID: accountId,
    R2_ACCESS_KEY_ID: accessKeyId,
    R2_SECRET_ACCESS_KEY: secretAccessKey,
    R2_BUCKET_NAME: bucket,
  } = process.env;
  if (
    !accountId ||
    !/^[a-f0-9]{32}$/.test(accountId) ||
    !accessKeyId ||
    !secretAccessKey ||
    !bucket
  )
    throw new Error("R2 document storage is not configured.");
  return new R2DocumentStore(
    new S3Client({
      region: "auto",
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId, secretAccessKey },
    }),
    bucket,
    authorize,
  );
}
