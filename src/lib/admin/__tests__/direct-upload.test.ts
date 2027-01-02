/** @jest-environment jsdom */
import { directMediaUpload, needsConversion } from "../direct-upload";

const done = { secure_url: "https://res.cloudinary.com/x/image/upload/v1/a.jpg", public_id: "a" };
const reply = (body: unknown, status = 200) => ({ ok: status < 400, status, json: async () => body });
type Sent = { headers: Record<string, string> };
/** Answers each storage call in turn. "drop" loses the connection. */
function storage(...answers: (ReturnType<typeof reply> | "drop")[]) {
  const sent: Sent[] = [];
  let last = answers[answers.length - 1];
  global.XMLHttpRequest = class {
    headers: Record<string, string> = {};
    upload: { onprogress?: (event: { loaded: number }) => void } = {};
    status = 0; responseText = ""; onload?: () => void; onerror?: () => void;
    open() {}
    setRequestHeader(name: string, value: string) { this.headers[name] = value; }
    async send() {
      sent.push({ headers: this.headers });
      const next = answers.shift() ?? last;
      last = next;
      this.upload.onprogress?.({ loaded: 3 * 1024 * 1024 });
      if (next === "drop") return this.onerror?.();
      this.status = next.status;
      this.responseText = JSON.stringify(await next.json());
      this.onload?.();
    }
  } as never;
  return sent;
}
const ticket = reply({ url: "https://api.cloudinary.com/up", params: { timestamp: "1" } });

function makeFile(size: number, type = "image/jpeg") {
  const file = new File([new Uint8Array(size)], "a.jpg", { type });
  // jsdom has no Blob.arrayBuffer.
  Object.defineProperty(file, "slice", { value: (start: number, end: number) => ({ arrayBuffer: async () => new ArrayBuffer(end - start) }) });
  return file;
}

beforeEach(() => {
  jest.spyOn(global, "setTimeout").mockImplementation(((run: () => void) => { run(); return 0; }) as never);
  Object.defineProperty(AbortSignal, "timeout", { value: () => new AbortController().signal, configurable: true });
  Object.defineProperty(global.crypto, "randomUUID", { value: () => "id", configurable: true });
});
afterEach(() => jest.restoreAllMocks());

it("sends a dropped chunk again and reports progress", async () => {
  global.fetch = jest.fn().mockResolvedValue(ticket);
  const sent = storage(reply({ done: false }), "drop", reply({}, 503), reply(done));
  const progress: number[] = [];
  await expect(directMediaUpload(makeFile(7 * 1024 * 1024), "image", "main", (part) => progress.push(Math.round(part * 100)))).resolves.toEqual(done);
  expect(sent.slice(1).map(({ headers }) => headers["Content-Range"])).toEqual(Array(3).fill("bytes 6291456-7340031/7340032"));
  expect(progress[0]).toBe(43);
  expect(progress.at(-1)).toBe(100);
});

it("explains a lost connection, and does not repeat a refusal", async () => {
  global.fetch = jest.fn().mockRejectedValue(new TypeError("Failed to fetch"));
  await expect(directMediaUpload(makeFile(10), "image")).rejects.toThrow("The connection dropped");
  global.fetch = jest.fn().mockResolvedValue(ticket);
  const sent = storage(reply({ error: { message: "File size too large" } }, 400));
  await expect(directMediaUpload(makeFile(10), "image")).rejects.toThrow("File size too large");
  expect(sent).toHaveLength(1);
});

it("converts phone formats, and leaves small MP4 files alone", () => {
  expect(needsConversion(makeFile(10, "video/quicktime"))).toBe(true);
  expect(needsConversion(makeFile(10, "video/mp4"))).toBe(false);
});
