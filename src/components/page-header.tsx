import { cn } from "@/lib/utils";
import { PortfolioIllustration, type IllustrationVariant } from "@/components/portfolio-illustration";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description: string;
  meta?: string;
  className?: string;
  illustrated?: boolean;
  illustration?: IllustrationVariant;
};

export function PageHeader({
  eyebrow,
  title,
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
          <h1 className="page-header-title">{title}</h1>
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
