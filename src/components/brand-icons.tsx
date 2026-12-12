import BehanceMark from "@thesvg/react/behance";
import CalendlyMark from "@thesvg/react/calendly";
import GithubMark from "@thesvg/react/github";
import MediumMark from "@thesvg/react/medium";
import XMark from "@thesvg/react/x";
import type { SVGProps } from "react";

type Props = SVGProps<SVGSVGElement>;

export function Github(props: Props) {
  return <GithubMark width={24} height={24} aria-hidden="true" {...props} variant="mono" />;
}

export function IconBrandBehance(props: Props) {
  return <BehanceMark width={24} height={24} aria-hidden="true" {...props} variant="mono" />;
}

export function IconBrandX(props: Props) {
  return <XMark width={24} height={24} aria-hidden="true" {...props} variant="mono" />;
}

export function Calendly(props: Props) {
  return <CalendlyMark width={24} height={24} aria-hidden="true" {...props} variant="mono" />;
}

export function Medium(props: Props) {
  return <MediumMark width={24} height={24} aria-hidden="true" {...props} variant="mono" />;
}
