import Link from "next/link";
import { agentAction } from "@/lib/agent-action";
import { SkillIcon } from "./dot-icon";
import { WidgetButton } from "./studio-widgets";

export type SkillRow = { slug: string; title: string; description: string };

/** What I work with, and the written guides I give to AI agents. */
export function SkillRows({ skills }: { skills: SkillRow[] }) {
  return <>
    <h2>Skills</h2>
    <p className="studio-note-line">How I work, written down so AI agents can follow it too. <WidgetButton id="stack" optional className="studio-word">See the tools I use</WidgetButton></p>
    <ul className="studio-skills">
      {skills.map((skill) => <li key={skill.slug}>
        <Link href={`/skills/${skill.slug}`} {...agentAction("open-skill", skill.title, { slug: skill.slug })}>
          <span className="studio-row-icon"><SkillIcon slug={skill.slug} /></span>
          <span className="studio-row-text"><strong>{skill.title}</strong><span>{skill.description}</span></span>
        </Link>
      </li>)}
    </ul>
  </>;
}
