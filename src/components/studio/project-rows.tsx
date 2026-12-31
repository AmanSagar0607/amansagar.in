import Link from "next/link";
import { agentAction } from "@/lib/agent-action";
import type { WallItem } from "@/lib/work-wall";
import { GitHubMark } from "./studio-tools";

/** Icon, name and one line per project, with either its real star count or its year. */
export function ProjectRows({ items, meta }: { items: WallItem[]; meta: "stars" | "year" }) {
  return (
    <ul className="studio-rows">
      {items.map((item) => (
        <li key={item.id}>
          <Link href={item.href!} {...(item.href!.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" })} {...agentAction("open-project", item.title, { href: item.href! })}>
            <span className="studio-row-icon" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element -- Small local marks. */}
              {item.icon ? <img src={item.icon} alt="" width="40" height="40" /> : item.title[0].toLowerCase()}
            </span>
            <span className="studio-row-text"><strong>{item.title}</strong><span>{item.text}</span></span>
            {meta === "year" ? item.year && <span className="studio-row-meta">{item.year}</span>
              : item.stars ? <span className="studio-row-meta"><GitHubMark />{item.stars}<span className="sr-only"> stars</span></span> : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}
