import type { HTMLAttributes } from "react";
import { cn } from "../cn";

/** A rounded photo container (`rounded-tile`) with a quiet placeholder fill. Give it an aspect ratio. */
export const ImageFrame = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("relative overflow-hidden rounded-tile bg-canvas-sunk", className)} {...props} />
);
