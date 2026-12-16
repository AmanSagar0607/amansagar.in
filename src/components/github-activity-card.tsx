"use client";

import Link from "next/link";
import { ArrowUpRight, CalendarDays, Mail } from "@/components/icons";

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
            href="https://calendly.com/amansagar0307/30min"
            target="_blank"
            className="hero-cta-button hero-cta-button-primary"
          >
            <CalendarDays className="h-4 w-4" />
            Book an intro call
          </Link>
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
