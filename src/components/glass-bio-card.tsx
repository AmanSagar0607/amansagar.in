"use client";

import Image from "next/image";
import { useState } from "react";
import { ProfileStatusBadge } from "@/components/profile-status";
import type { ProfileStatus } from "@/lib/profile-status";
import { SITE_URL } from "@/lib/site-url";
import styles from "./glass-bio-card.module.css";

function ShareIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0" aria-hidden="true">
    <path d="M12 15V3m-4 4 4-4 4 4M7 11H5v10h14V11h-2" />
  </svg>;
}

export type BioProfile = {
  name: string;
  avatar: string;
  description: string;
  role?: string;
  status?: ProfileStatus;
};

export function BioPortrait({ profile, compact = false }: { profile: BioProfile; compact?: boolean }) {
  return (
    <span className="relative block aspect-square overflow-hidden rounded-[inherit] bg-stone-200">
      <Image src={profile.avatar} alt={compact ? "" : profile.name} fill unoptimized
        sizes={compact ? "150px" : "(max-width: 640px) 85vw, 380px"} className="object-cover object-top" />
      <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
      <span className={styles.frost} />
      <span className={compact ? "absolute inset-x-2 bottom-3 text-center text-white [text-shadow:0_1px_4px_#000]" : "absolute inset-x-4 bottom-4 text-center text-white [text-shadow:0_1px_4px_#000]"}>
        <span className={compact ? "block text-sm font-medium leading-tight" : "block text-xl font-medium tracking-tight"}>{profile.name}</span>
        <span className={compact ? "mt-1 block text-[10px] leading-tight text-white/90" : "mt-1 block text-sm text-white/90"}>{profile.role}</span>
      </span>
    </span>
  );
}

export function GlassBioPreview({ profile }: { profile: BioProfile }) {
  return <span aria-hidden="true" className={styles.surface + " " + styles.preview}>
    <span className={styles.photo}><BioPortrait profile={profile} compact /></span>
    <span className={styles.share}><ShareIcon />Share profile</span>
  </span>;
}

export function GlassBioCard({ profile }: { profile: BioProfile }) {
  const [message, setMessage] = useState("");
  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title: profile.name, url: SITE_URL });
      } else {
        await navigator.clipboard.writeText(SITE_URL);
        setMessage("Profile link copied.");
      }
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError"))
        setMessage("Couldn’t share. Please copy " + SITE_URL);
    }
  }
  return (
    <article className={styles.surface + " relative mx-auto w-full max-w-[15rem]"}>
      <div className={styles.photo}><BioPortrait profile={profile} /></div>
      <div className="space-y-2 px-3 pt-2 pb-1.5">
        <button type="button" onClick={share}
          className={styles.share + " min-h-11! hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2"}>
          <ShareIcon />
          Share profile
        </button>
        {profile.description && <details className="text-xs text-foreground">
          <summary className="cursor-pointer rounded-md py-1 text-center focus-visible:outline-2">About {profile.name.split(" ")[0]}</summary>
          <div className="space-y-2 pt-2 pb-1">
            <ProfileStatusBadge status={profile.status} />
            <p className="whitespace-pre-wrap leading-relaxed">{profile.description}</p>
          </div>
        </details>}
        {message && <p role="status" className="text-center text-xs">{message}</p>}
      </div>
    </article>
  );
}
