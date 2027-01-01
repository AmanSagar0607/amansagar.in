import ReactMarkdown from "react-markdown";
import type { ExperienceItemType } from "@/components/work-experience";

/** Site icons of past employers, used when the CMS entry has no logo. */
const logos: [name: RegExp, src: string][] = [[/nirnaya/i, "/company-logos/nirnaya.png"], [/triggrs/i, "/company-logos/triggrs.png"], [/khuladibba/i, "/company-logos/khuladibba.png"]];

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "10.2025" reads as "Oct 2025"; a bare year stays as it is. */
function when(value?: string) {
  if (!value) return "Present";
  const [month, year] = value.split(".");
  return year && months[Number(month) - 1] ? `${months[Number(month) - 1]} ${year}` : value;
}

/** Company, role and dates, in the same plain rows as the rest of the page. A row opens its details. */
export function ExperienceRows({ experiences }: { experiences: ExperienceItemType[] }) {
  return (
    <ul className="studio-jobs">
      {experiences.flatMap((company) => company.positions.map((position) => {
        const logo = company.companyLogo || logos.find(([name]) => name.test(company.companyName))?.[1];
        const row = <>
          <span className="studio-job-logo" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element -- Small marks from any host the CMS allows. */}
            {logo ? <img src={logo} alt="" width="40" height="40" /> : company.companyName[0]}
          </span>
          <span className="studio-job-text"><strong>{company.companyName}{company.isCurrentEmployer && <i className="studio-job-now"><span className="sr-only">Current employer</span></i>}</strong><span>{position.title}</span></span>
          <span className="studio-row-meta">{when(position.employmentPeriod.start)} – {when(position.employmentPeriod.end)}</span>
        </>;
        const details = position.description || position.skills?.length;
        return (
          <li key={`${company.id}-${position.id}`}>
            {details ? <details>
              <summary>{row}</summary>
              <div>
                {position.description && <ReactMarkdown>{position.description}</ReactMarkdown>}
                {position.skills?.length ? <p>{position.skills.join(" · ")}</p> : null}
              </div>
            </details> : <div className="studio-job">{row}</div>}
          </li>
        );
      }))}
    </ul>
  );
}
