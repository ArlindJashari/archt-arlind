import type { SVGProps } from "react";
import { cn } from "../cn";

/** The mark's outline on a 320x375 grid: an arched opening in a solid frame, its sill stepped. Flat, one colour. */
export const logoPath = "M0 0H320V320.5H160V375H0ZM54 320.5H160V266.5H266V160.5A106 106 0 0 0 54 160.5Z";

export const LogoMark = ({ className, ...props }: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 320 375" aria-hidden="true" className={cn("h-5 w-auto fill-current", className)} {...props}>
    <path d={logoPath} />
  </svg>
);

export interface LogoProps {
  /** Show the "archtaste" wordmark next to the mark. */
  wordmark?: boolean;
  className?: string;
}

/** Inherits colour from its parent (currentColor), so it works on any surface. */
export const Logo = ({ wordmark = true, className }: LogoProps) => (
  <span className={cn("inline-flex items-center gap-2", className)}>
    <LogoMark />
    {wordmark ? <span className="text-small font-semibold tracking-tight">archtaste</span> : <span className="sr-only">archtaste</span>}
  </span>
);
