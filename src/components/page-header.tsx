import { cn } from "@/lib/utils";
import { PortfolioIllustration } from "@/components/portfolio-illustration";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description: string;
  meta?: string;
  className?: string;
  illustrated?: boolean;
};

export function PageHeader({
  eyebrow,
  title,
  description,
  meta,
  className,
  illustrated = true,
}: PageHeaderProps) {
  return (
    <header className={cn("page-header screen-line-bottom relative isolate", className)}>
      {illustrated && <PortfolioIllustration className="-z-10" />}
      <div>
        {eyebrow ? <p className="page-header-eyebrow">{eyebrow}</p> : null}
        <h1 className="page-header-title">{title}</h1>
      </div>
      <div className="page-header-copy">
        <p>{description}</p>
        {meta ? <span>{meta}</span> : null}
      </div>
    </header>
  );
}
