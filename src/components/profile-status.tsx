"use client";

import { BellOff, EyeOff, MessageCircle, Target } from "@/components/icons";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { profileStatusLabels, type ProfileStatus } from "@/lib/admin/site-settings";

const icons = {
  hidden: EyeOff,
  online: MessageCircle,
  focus: Target,
  "do-not-disturb": BellOff,
};

export function ProfileStatusIcon({ status }: { status: ProfileStatus }) {
  const Icon = icons[status];
  return <Icon aria-hidden="true" className="size-4 shrink-0" />;
}

const statusSurface = "border border-neutral-300 bg-neutral-200 text-neutral-800 dark:border-neutral-600 dark:bg-neutral-700 dark:text-neutral-100";

export function ProfileStatusLabel({ status }: { status?: ProfileStatus }) {
  if (!status || status === "hidden") return null;

  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium ${statusSurface}`}>
      <ProfileStatusIcon status={status} />
      {profileStatusLabels[status]}
    </span>
  );
}

export function ProfileStatusBadge({ status, container }: {
  status?: ProfileStatus;
  container?: HTMLElement | null;
}) {
  if (!status || status === "hidden") return null;
  const label = profileStatusLabels[status];

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`Profile status: ${label}`}
          className="group/status absolute -top-1 -right-2 grid size-11 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <span className={`pointer-events-none grid size-6 place-items-center rounded-full ring-2 ring-background group-hover/status:scale-125 group-focus-visible/status:scale-125 group-data-[state=open]/status:scale-125 motion-safe:transition-transform motion-safe:duration-150 ${statusSurface}`}>
            <ProfileStatusIcon status={status} />
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        container={container}
        side="top"
        sideOffset={4}
        aria-label="Current profile status"
        className="flex w-auto max-w-[calc(100vw-1rem)] items-center gap-2 rounded-full px-3 py-2 text-sm font-medium shadow-sm motion-reduce:animate-none"
      >
        <ProfileStatusIcon status={status} />
        {label}
      </PopoverContent>
    </Popover>
  );
}
