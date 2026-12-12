"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { AmanSignature } from "@/components/aman-signature";
import { Advertisement } from "@/components/advertisement";
import { ArrowUpRight, RefreshCw } from "@/components/icons";
import { PortfolioBanner } from "@/components/portfolio-banner";
import { ProfileStatusBadge } from "@/components/profile-status";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { profileStatusLabels, type ProfileStatus } from "@/lib/admin/site-settings";
import type { SponsorAd } from "@/lib/sponsors";
import { cn } from "@/lib/utils";

const categories = ["All", "Motion", "Controls", "Layout"] as const;
type Category = (typeof categories)[number];

const sponsorAds: SponsorAd[] = [
  {
    id: "zappa",
    name: "Zappa",
    href: "/projects/zappa",
    logoUrl: "",
    description: "Privacy-first web analytics for developers. See what brings visitors to your site.",
  },
  {
    id: "true-memory",
    name: "True Memory",
    href: "/projects/truememory",
    logoUrl: "",
    description: "Memory and retrieval for AI agents that need to carry context across conversations.",
  },
];

const previewStates = ["online", "focus", "do-not-disturb"] as const satisfies readonly ProfileStatus[];
const sourceRoot = "https://github.com/AmanSagar0607/amansagar.in/blob/main/src/components";

function SignatureDemo() {
  const [replay, setReplay] = useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="w-full max-w-44">
        <AmanSignature key={replay} />
      </div>
      <Button variant="outline" size="sm" className="rounded-full" onClick={() => setReplay((value) => value + 1)}>
        <RefreshCw /> Replay
      </Button>
    </div>
  );
}

function StatusDemo({ avatarSrc }: { avatarSrc: string }) {
  const [status, setStatus] = useState<(typeof previewStates)[number]>("online");
  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="relative size-20 rounded-full border-2 border-background bg-muted">
        <Image src={avatarSrc} alt="" fill unoptimized sizes="80px" className="rounded-full object-cover grayscale" />
        <ProfileStatusBadge status={status} />
      </div>
      <div role="group" aria-label="Preview avatar status" className="flex flex-wrap justify-center gap-1">
        {previewStates.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={status === value}
            onClick={() => setStatus(value)}
            className="min-h-8 cursor-pointer rounded-full border px-2 text-xs text-muted-foreground aria-pressed:bg-foreground aria-pressed:text-background focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {profileStatusLabels[value]}
          </button>
        ))}
      </div>
    </div>
  );
}

type Demo = {
  id: string;
  title: string;
  description: string;
  category: Exclude<Category, "All">;
  source: string;
  usage: string;
  preview: ReactNode;
  wide?: boolean;
};

function ShowcaseCard({ demo }: { demo: Demo }) {
  return (
    <article
      id={demo.id}
      aria-labelledby={`${demo.id}-heading`}
      className={cn("min-w-0 scroll-mt-24 rounded-2xl border bg-background p-3 sm:p-4", demo.wide && "sm:col-span-2 lg:col-span-3")}
    >
      <h2 id={`${demo.id}-heading`} className="text-sm font-semibold">{demo.title}</h2>
      <p className="mt-1 min-h-10 text-xs leading-relaxed text-muted-foreground">{demo.description}</p>
      <Tabs defaultValue="preview" className="mt-2 gap-2">
        <TabsList aria-label={`${demo.title} view`} className="min-w-0 rounded-full">
          <TabsTrigger value="preview" className="min-h-8 rounded-full text-xs">Preview</TabsTrigger>
          <TabsTrigger value="code" className="min-h-8 rounded-full text-xs">Code</TabsTrigger>
        </TabsList>
        <TabsContent value="preview">
          <div className={cn(
            "rounded-xl border bg-muted/30",
            demo.wide ? "overflow-hidden" : "grid min-h-64 place-items-center px-1.5 py-4",
          )}>
            {demo.preview}
          </div>
        </TabsContent>
        <TabsContent value="code" className="min-w-0 space-y-2">
          <CodeBlock className="max-w-full text-xs">{demo.usage}</CodeBlock>
          <a
            href={`${sourceRoot}/${demo.source}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-sm text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            View source <ArrowUpRight aria-hidden="true" className="size-3" />
          </a>
        </TabsContent>
      </Tabs>
    </article>
  );
}

export function ComponentGallery({
  name,
  avatarSrc,
  tagline,
}: {
  name: string;
  avatarSrc: string;
  tagline: string;
}) {
  const [category, setCategory] = useState<Category>("All");
  const demos: Demo[] = [
    {
      id: "signature",
      title: "Animated Signature",
      category: "Motion",
      description: "Handwritten strokes drawn in sequence.",
      source: "aman-signature.tsx",
      usage: 'import { AmanSignature } from "@/components/aman-signature";\n\n<AmanSignature />',
      preview: <SignatureDemo />,
    },
    {
      id: "sponsor",
      title: "Sponsor Card",
      category: "Controls",
      description: "Rotating announcements with a Step Player.",
      source: "advertisement.tsx",
      usage: 'import { Advertisement } from "@/components/advertisement";\n\n<Advertisement\n  ads={[\n    {\n      id: "zappa",\n      name: "Zappa",\n      href: "/projects/zappa",\n      logoUrl: "",\n      description: "Privacy-first web analytics.",\n    },\n  ]}\n  interval={9000}\n/>',
      preview: <Advertisement ads={sponsorAds} label="Example sponsors" className="max-w-full" />,
    },
    {
      id: "avatar-status",
      title: "Avatar Status",
      category: "Controls",
      description: "A compact badge that reveals the current status.",
      source: "profile-status.tsx",
      usage: 'import Image from "next/image";\nimport { ProfileStatusBadge } from "@/components/profile-status";\n\n<div className="relative size-20">\n  <Image src="/aman-avatar.webp" alt="" fill sizes="80px"\n    className="rounded-full object-cover" />\n  <ProfileStatusBadge status="online" />\n</div>',
      preview: <StatusDemo avatarSrc={avatarSrc} />,
    },
    {
      id: "portfolio-banner",
      title: "Portfolio Banner",
      category: "Layout",
      description: "A layered banner with an overlapping portrait and an expandable profile.",
      source: "portfolio-banner.tsx",
      usage: 'import { PortfolioBanner } from "@/components/portfolio-banner";\n\n<PortfolioBanner\n  name="Aman Sagar"\n  tagline="Building software, shipping products."\n  avatarSrc="/aman-avatar.webp"\n  interactive\n/>',
      preview: <PortfolioBanner name={name} tagline={tagline} avatarSrc={avatarSrc} interactive headingAs="h3" />,
      wide: true,
    },
  ];

  return (
    <div className="px-4 pt-6 sm:px-6">
      <div role="group" aria-label="Filter components" className="mb-5 inline-flex max-w-full flex-wrap gap-1 rounded-full border bg-muted/50 p-1">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
            className="min-h-9 cursor-pointer rounded-full px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-3"
          >
            {item}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {demos.filter((demo) => category === "All" || demo.category === category)
          .map((demo) => <ShowcaseCard key={demo.id} demo={demo} />)}
      </div>
    </div>
  );
}
