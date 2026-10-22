import type { HTMLAttributes } from "react";
import { cn } from "../cn";

/**
 * The Archtaste image frame: a doorway (rounded top, flat base). The brand shape for profile imagery,
 * on the site, on share cards and on Instagram. Give it an aspect ratio (3/4 is the standard).
 */
export const ArchFrame = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("relative overflow-hidden rounded-t-full bg-canvas-sunk", className)} {...props} />
);
