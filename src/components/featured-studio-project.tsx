"use client";

import { useState } from "react";
import {
  HoverCard,
  HoverCardTrigger,
  HoverCardContent,
} from "@/components/ui/hover-card";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "@/components/icons";
import { GlassSurface } from "@/components/ui/glass-surface";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import type { Project } from "@/types/project";
import styles from "./product-first-studio.module.css";

// Illustrative portfolio demo, never presented as live analytics.
const sampleReferrals = [
  { source: "ChatGPT", visits: 84 },
  { source: "Perplexity", visits: 42 },
  { source: "Claude", visits: 14 },
];

export function FeaturedStudioProject({ project }: { project: Project }) {
  const reduceMotion = useReducedMotion();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const href = project.slug ? `/projects/${project.slug}` : project.link;
  return (
    <article className={styles.featured} aria-labelledby="featured-work-title">
      <Dialog
        open={demoOpen}
        onOpenChange={(open) => {
          setDemoOpen(open);
          setPreviewOpen(false);
        }}
      >
        <HoverCard
          open={!demoOpen && previewOpen}
          onOpenChange={setPreviewOpen}
          openDelay={180}
        >
          <p className={styles.projectLine}>
            <span>Currently building</span>
            <DialogTrigger asChild>
              <HoverCardTrigger asChild>
                <button
                  type="button"
                  className={styles.projectLink}
                  onFocus={() => {
                    if (!demoOpen) setPreviewOpen(true);
                  }}
                  onBlur={() => setPreviewOpen(false)}
                >
                  <span id="featured-work-title">Zappa</span>{" "}
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </button>
              </HoverCardTrigger>
            </DialogTrigger>
          </p>
          <HoverCardContent
            align="start"
            sideOffset={8}
            className={styles.hoverPreview}
          >
            <div className={styles.hoverImage}>
              <Image
                src={project.src}
                alt="Zappa website preview"
                fill
                sizes="352px"
                className={styles.productImage}
              />
            </div>
            <p className={styles.previewHint}>Zappa · Click to try the demo</p>
          </HoverCardContent>
        </HoverCard>
        <p className={styles.linkDescription}>
          Privacy-first web analytics for developers.
        </p>
        <DialogContent
          showGlassSurface={false}
          className={`site-glass-card ${styles.demoDialog}`}
        >
          <GlassSurface frosted />
          <header className={styles.dialogHeading}>
            <DialogTitle>Zappa · AI referrals</DialogTitle>
            <DialogDescription>
              Illustrative demo with sample data, not live traffic.
            </DialogDescription>
          </header>
          <section
            id="zappa-demo"
            className={`ss-stage ${styles.demo}`}
            aria-label="AI referrals sample result"
          >
            <div className={styles.demoHeading}>
              <span>AI referrals</span>
              <span className={styles.sampleBadge}>Sample data · 7 days</span>
            </div>
            <div className={styles.demoTotal}>
              <strong>140</strong>
              <span>visits from AI assistants</span>
            </div>
            <div className={styles.sourceList}>
              {sampleReferrals.map(({ source, visits }, index) => (
                <div className={styles.sourceRow} key={source}>
                  <div>
                    <span>{source}</span>
                    <span>{visits}</span>
                  </div>
                  <div className={styles.barTrack}>
                    <motion.div
                      className={styles.barFill}
                      initial={reduceMotion ? false : { scaleX: 0 }}
                      animate={{ scaleX: visits / 84 }}
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : {
                              duration: 0.4,
                              delay: index * 0.06,
                              ease: "easeOut",
                            }
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
          <div className={styles.projectActions}>
            <Link href={href} className={styles.primaryAction}>
              View project{" "}
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
            {project.link && (
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondaryAction}
              >
                Visit website <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </article>
  );
}
