"use client";

// Adapted from OpenSourceUI's Twitter Post. See opensourceui.LICENSE.
import Image from "next/image";
import { useEffect, useState } from "react";
import { xHandle, xProfile, type XPost } from "@/lib/x-post";

export function LatestXPost({ name, avatar }: { name: string; avatar: string }) {
  const [post, setPost] = useState<XPost | null>();

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/latest-x-post", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((value) => { if (!controller.signal.aborted) setPost(value); })
      .catch(() => { if (!controller.signal.aborted) setPost(null); });
    return () => controller.abort();
  }, []);

  return (
    <article className="rounded-2xl border bg-card p-4 text-card-foreground sm:p-5">
      <header className="flex items-center gap-3">
        <Image src={avatar} alt="" width={44} height={44} unoptimized className="size-11 rounded-full object-cover" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{name}</p>
          <a href={xProfile} target="_blank" rel="noreferrer" className="text-sm text-muted-foreground hover:underline">@{xHandle}</a>
        </div>
        <span aria-hidden="true" className="text-xl">𝕏</span>
      </header>
      {post === undefined ? (
        <div role="status" className="mt-5 space-y-2 motion-safe:animate-pulse">
          <span className="sr-only">Loading post</span>
          <div className="h-3 w-full rounded bg-muted" />
          <div className="h-3 w-2/3 rounded bg-muted" />
        </div>
      ) : post ? (
        <>
          <p className="mt-4 whitespace-pre-wrap [overflow-wrap:anywhere]">{post.text}</p>
          {post.date && <time className="mt-3 block text-sm text-muted-foreground" dateTime={post.date}>{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(post.date))}</time>}
          <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3 text-sm">
            {post.metrics && <span className="text-muted-foreground">{post.metrics.replies} replies · {post.metrics.reposts} reposts · {post.metrics.likes} likes</span>}
            <a href={post.url} target="_blank" rel="noreferrer" className="font-medium hover:underline">View post on X ↗</a>
          </footer>
        </>
      ) : <a href={xProfile} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm font-medium hover:underline">View profile on X ↗</a>}
    </article>
  );
}
