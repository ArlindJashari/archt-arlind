import type { HTMLAttributes } from "react";
import { cn } from "../cn";
import { Text, type TextProps } from "./Text";

/** Small uppercase overline above a title or a group. Tone follows the surface (subtle on canvas, inherit on photos). */
export const Eyebrow = ({ className, tone = "subtle", ...props }: Omit<TextProps, "variant"> & HTMLAttributes<HTMLElement>) => (
  <Text variant="micro" tone={tone} className={cn("uppercase tracking-eyebrow", className)} {...props} />
);
