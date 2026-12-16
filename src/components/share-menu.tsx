"use client"

import { copyWithFeedback } from "@/lib/copy-with-feedback";

import { Button } from "@/components/ui/button"
import { agentAction } from "@/lib/agent-action"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ShareIcon, LinkIcon, EllipsisIcon, IconBrandX as XIcon, IconBrandLinkedin as LinkedInIcon } from "@/components/icons"

export type ShareMenuProps = {
  /** Title passed to the native share sheet. */
  title: string
  /** URL to share. Relative URLs are resolved against the current origin. */
  url: string
}

export function ShareMenu({ title, url }: ShareMenuProps) {
  const absoluteUrl = url.startsWith("http")
    ? url
    : typeof window !== "undefined"
      ? new URL(url, window.location.origin).toString()
      : url

  const urlEncoded = encodeURIComponent(absoluteUrl)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" size="icon-sm" {...agentAction("open-share-menu", "Share", { url })}>
          <ShareIcon
          />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        className="w-fit"
        align="start"
        alignOffset={-6}
        collisionPadding={16}
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        <DropdownMenuItem asChild onSelect={() => { void copyText(absoluteUrl) }}>
          <button type="button" className="w-full" {...agentAction("copy", "Copy link", { url })}>
            <LinkIcon aria-hidden="true" />
            Copy link
          </button>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <a
            href={`https://x.com/intent/tweet?url=${urlEncoded}`}
            target="_blank"
            rel="noopener"
            {...agentAction("share", "Share on X", { url, platform: "x" })}
          >
            <XIcon />
            Share on X
          </a>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <a
            href={`https://www.linkedin.com/sharing/share-offsite?url=${urlEncoded}`}
            target="_blank"
            rel="noopener"
            {...agentAction("share", "Share on LinkedIn", { url, platform: "linkedin" })}
          >
            <LinkedInIcon />
            Share on LinkedIn
          </a>
        </DropdownMenuItem>

        {typeof navigator !== "undefined" && "share" in navigator && (
          <DropdownMenuItem
            asChild
            onSelect={(e) => {
              e.preventDefault() // Prevent the menu from closing
              navigator.share({ title, url: absoluteUrl }).catch(() => {})
            }}
          >
            <button type="button" className="w-full" {...agentAction("share", "Other app", { url, platform: "native" })}>
              <EllipsisIcon aria-hidden="true" />
              Other app
            </button>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const copyText = async (text: string) => {
  try {
    await copyWithFeedback(text)
    return true
  } catch {
    return false
  }
}
