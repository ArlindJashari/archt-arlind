import type { ReactNode } from "react";
import { cn } from "../cn";

export interface StatProps {
  label: string;
  value: ReactNode;
  className?: string;
}

/** A small fact: caption on top, value below. Practical details, specs. */
export const Stat = ({ label, value, className }: StatProps) => (
  <div className={className}>
    <p className="text-caption text-ink-subtle">{label}</p>
    <p className={cn("mt-1 text-title")}>{value}</p>
  </div>
);
