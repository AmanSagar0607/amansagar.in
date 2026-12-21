"use client";

import Link from "next/link";
import { Button } from "@/components/liqui/button";
import { ArrowUpRight, Calendar, CalendarDays } from "@/components/icons";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const bookingUrl = "https://calendly.com/amansagar0307/30min";

export function GitHubActivityCard({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "hero-cta-card hero-contact-compact" : "hero-cta-card"}>
      <div className="hero-cta-footer">
        {compact && <div className="space-y-1.5"><h2 className="flex items-center gap-2 text-sm font-semibold"><span aria-hidden="true" className="hire-status-dot" />Hire me</h2><p className="text-xs leading-relaxed text-muted-foreground">Have a project in mind? Let’s talk.</p></div>}
        <p className="text-foreground text-sm font-medium">
          {!compact && "Interested in working together? View my "}
          {/* /resume can redirect to Drive, so it requires a document navigation. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/resume" className="link-underline">{compact ? "View résumé" : "resume"}</a>
          <ArrowUpRight className="ml-1 inline h-3.5 w-3.5" />
        </p>
        <div className="hero-cta-actions">
          <Button
            variant="accent"
            render={<Link href={bookingUrl} target="_blank" rel="noreferrer" />}
            nativeButton={false}
            className="cursor-pointer [&_svg]:size-4"
          >
            <CalendarDays className="h-4 w-4" />
            {compact ? "Book a call" : "Book an intro call"}
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <button type="button" className="hero-cta-button">
                <Calendar className="h-4 w-4" />
                View calendar
              </button>
            </DialogTrigger>
            <DialogContent className="max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] gap-0 overflow-y-auto p-0 sm:max-w-4xl">
              <header className="border-b px-4 py-3 pr-11 sm:px-6">
                <DialogTitle>Book an intro call</DialogTitle>
                <DialogDescription>30-minute call</DialogDescription>
              </header>
              <iframe title="Available intro call dates and times" src={bookingUrl}
                className="h-[min(700px,calc(100dvh-9rem))] w-full border-0 bg-white" />
              <div className="border-t px-4 py-3 text-sm sm:px-6">
                <Link href={bookingUrl} target="_blank" rel="noreferrer" className="link-underline">Open in Calendly <ArrowUpRight className="inline size-3.5" /></Link>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}
