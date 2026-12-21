"use client";

import Image from "next/image";
import { useId, useRef, useState, type ReactNode, type Ref } from "react";
import { UserRound, X } from "@/components/icons";
import { agentAction } from "@/lib/agent-action";

type BioProps = {
  name: string;
  tagline: string;
  avatarSrc: string;
  children?: ReactNode;
  className?: string;
};

export function BioButton(props: BioProps) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          dialog.current?.showModal();
          setOpen(dialog.current?.open === true);
        }}
        {...agentAction("open-bio", "Bio", { name: props.name })}
        aria-haspopup="dialog"
        aria-controls={id}
        aria-expanded={open}
        data-state={open ? "open" : "closed"}
        className={`inline-flex min-h-11 shrink-0 cursor-pointer touch-manipulation items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 ${props.className ?? ""}`}
      >
        <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border px-2.5 text-xs font-medium transition-colors hover:bg-accent sm:h-9 sm:px-3 sm:text-sm">
          <UserRound aria-hidden="true" className="size-3.5 sm:size-4" />
          Bio
        </span>
      </button>
      <BioCard {...props} id={id} dialogRef={dialog} onClose={() => setOpen(false)} />
    </>
  );
}

export function BioCard({ id, dialogRef, name, tagline, avatarSrc, children, onClose }: BioProps & {
  id: string;
  dialogRef: Ref<HTMLDialogElement>;
  onClose?: () => void;
}) {
  return (
    <dialog
      id={id}
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby={`${id}-profile`}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-auto rounded-2xl border border-border bg-background px-0 pt-0 pb-4 text-foreground backdrop:bg-black/55 sm:pb-6"
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
          event.currentTarget.close();
        }
      }}
    >
      <header className="relative px-4 pt-16 sm:px-6 sm:pt-20">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-16 border-b border-border bg-linear-to-br from-neutral-300 via-neutral-100 to-neutral-200 dark:from-neutral-600 dark:via-neutral-800 dark:to-neutral-900 sm:h-20" />
        <form method="dialog" className="absolute top-2 right-2 sm:top-3 sm:right-3">
          <button type="submit" {...agentAction("close-bio", "Close profile")} className="grid size-11 cursor-pointer place-items-center rounded-full border border-border bg-background/90 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2">
            <X className="size-5" aria-hidden="true" />
          </button>
        </form>
        <div className="relative -mt-6 mb-2 size-12 rounded-full border-2 border-background bg-muted sm:-mt-8 sm:size-16">
          <Image src={avatarSrc} alt="" fill unoptimized sizes="(min-width: 640px) 64px, 48px" className="rounded-full object-cover grayscale" />
        </div>
        <h2 id={`${id}-profile`} className="text-2xl font-bold tracking-tight [overflow-wrap:anywhere] sm:text-3xl">{name}</h2>
        <p className="mt-1 font-mono text-xs leading-relaxed text-muted-foreground [overflow-wrap:anywhere] sm:text-sm">{tagline}</p>
      </header>
      {children && (
        <section aria-labelledby={`${id}-about`} className="mx-4 mt-4 border-t border-border pt-3 text-sm leading-relaxed sm:mx-6">
          <h3 id={`${id}-about`} className="mb-1.5 font-semibold">About</h3>
          <div className="text-muted-foreground [overflow-wrap:anywhere]">{children}</div>
        </section>
      )}
    </dialog>
  );
}
