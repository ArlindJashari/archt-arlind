import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "../cn";
import { IconBadge } from "./IconBadge";

export interface LinkCardProps {
  to: string;
  title: string;
  hint?: string;
  icon: ReactNode;
  className?: string;
}

/** A whole-card link with an icon, a title and a quiet hint. Hover fills the icon with ink. */
export const LinkCard = ({ to, title, hint = "Explore →", icon, className }: LinkCardProps) => (
  <Link
    to={to}
    className={cn(
      "group flex items-center gap-5 rounded-card border border-ink/10 bg-canvas p-5 transition-colors duration-base ease-ds-out hover:border-ink/30",
      "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
      className
    )}
  >
    <IconBadge>{icon}</IconBadge>
    <div className="min-w-0">
      <h3 className="text-title">{title}</h3>
      <p className="mt-0.5 text-caption text-ink-subtle transition-colors duration-base group-hover:text-ink">{hint}</p>
    </div>
  </Link>
);
