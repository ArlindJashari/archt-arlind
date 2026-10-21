import type { SVGProps } from "react";
import { cn } from "../cn";

export const LogoMark = ({ className, ...props }: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 14 20" aria-hidden="true" className={cn("h-5 w-auto fill-current", className)} {...props}>
    <path d="M7 0C3.1 0 0 3 0 6.8c0 2.2 1 4 2.6 5.3L3.4 20h7.2l.8-7.9C13 10.8 14 9 14 6.8 14 3 10.9 0 7 0Z" />
    <ellipse cx="7" cy="7.5" rx="2.6" ry="2.3" className="fill-canvas" />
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
