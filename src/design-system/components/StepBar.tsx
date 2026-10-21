import { cn } from "../cn";

export interface StepBarProps {
  total: number;
  /** Zero-based index of the current step. */
  current: number;
  className?: string;
}

/** Segmented progress for multi-step flows. */
export const StepBar = ({ total, current, className }: StepBarProps) => (
  <div className={cn("flex items-center gap-2", className)} role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={current + 1}>
    {Array.from({ length: total }, (_, i) => (
      <span key={i} className={cn("h-0.5 flex-1 rounded-full transition-colors duration-slow ease-ds-out", i <= current ? "bg-ink" : "bg-ink/15")} />
    ))}
  </div>
);
