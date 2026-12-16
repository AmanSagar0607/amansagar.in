"use client";

import Link from "next/link";
import { ArrowUpRight, Calendar, CalendarDays, Mail } from "@/components/icons";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const bookingUrl = "https://calendly.com/amansagar0307/30min";

export function GitHubActivityCard({ profileUrl }: { profileUrl: string }) {
  return (
    <div className="hero-cta-card">
      <div className="hero-cta-footer">
        <p className="text-foreground text-sm font-medium">
          Interested in working together? Check out my{" "}
          <Link
            href={profileUrl}
            target="_blank"
            className="link-underline text-muted-foreground"
          >
            GitHub
          </Link>{" "}
          or Resume
          <ArrowUpRight className="ml-1 inline h-3.5 w-3.5" />
        </p>
        <div className="hero-cta-actions">
          <Link
            href={bookingUrl}
            target="_blank"
            className="hero-cta-button hero-cta-button-primary"
          >
            <CalendarDays className="h-4 w-4" />
            Book an intro call
          </Link>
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
          <Link
            href="mailto:amansagar0307@gmail.com"
            className="hero-cta-button"
          >
            <Mail className="h-4 w-4" />
            Send an email
          </Link>
        </div>
      </div>
    </div>
  );
}
