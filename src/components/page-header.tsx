import { BackLink } from "@/components/back-link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { PortfolioIllustration, type IllustrationVariant } from "@/components/portfolio-illustration";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  titleAction?: ReactNode;
  description: string;
  meta?: string;
  className?: string;
  illustrated?: boolean;
  illustration?: IllustrationVariant;
  /** A listing page, which the studio design lays out wider. */
  wide?: boolean;
};

export function PageHeader({
  eyebrow,
  title,
  titleAction,
  description,
  meta,
  className,
  illustrated = true,
  illustration = "page",
  wide = false,
}: PageHeaderProps) {
  // The studio design drops the classic full stop after a title.
  const heading = title.endsWith(".") ? <>{title.slice(0, -1)}<span className="page-header-dot">.</span></> : title;
  return (
    <header className={cn("page-header screen-line-bottom relative isolate", illustrated && "page-header-illustrated", wide && "page-header-wide", className)}>
      <div className={illustrated ? "min-w-0 space-y-3" : "contents"}>
        <div>
          {eyebrow ? <p className="page-header-eyebrow">{eyebrow}</p> : null}
          {titleAction ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <BackLink />
              <h1 className="page-header-title">{heading}</h1>
              {titleAction}
            </div>
          ) : <div className="back-row"><BackLink /><h1 className="page-header-title">{heading}</h1></div>}
        </div>
        <div className="page-header-copy">
          <p>{description}</p>
          {meta ? <span>{meta}</span> : null}
        </div>
      </div>
      {illustrated && <PortfolioIllustration placement="header" variant={illustration} />}
    </header>
  );
}
