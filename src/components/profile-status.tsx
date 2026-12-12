"use client";

import { BellOff, EyeOff, MessageCircle, Target } from "lucide-react";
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

export function ProfileStatusBadge({ status }: { status?: ProfileStatus }) {
  if (!status || status === "hidden") return null;
  const label = profileStatusLabels[status];

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`Profile status: ${label}`}
          className="absolute -top-1 -right-2 grid size-11 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <span className="grid size-8 place-items-center rounded-full bg-foreground text-background ring-2 ring-background">
            <ProfileStatusIcon status={status} />
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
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
