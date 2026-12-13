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
}: PageHeaderProps) {
  return (
    <header className={cn("page-header screen-line-bottom relative isolate", illustrated && "page-header-illustrated", className)}>
      <div className={illustrated ? "min-w-0 space-y-3" : "contents"}>
        <div>
          {eyebrow ? <p className="page-header-eyebrow">{eyebrow}</p> : null}
          {titleAction ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="page-header-title">{title}</h1>
              {titleAction}
            </div>
          ) : <h1 className="page-header-title">{title}</h1>}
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
