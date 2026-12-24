import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// tailwind-merge must know our custom scale names, otherwise `text-display` is mistaken for a colour
// and silently removed when combined with `text-ink`.
const twMerge = extendTailwindMerge({
  extend: {
    // Our spacing names, so a later `mb-8` replaces `mb-stack` and `py-section` replaces `py-4`.
    theme: { spacing: ["gutter", "section", "block", "stack"] },
    classGroups: {
      "font-size": [{ text: ["display-xl", "display", "headline", "menu", "lead", "title", "body", "small", "caption", "micro", "nav", "banner"] }],
      "max-w": [{ "max-w": ["container"] }],
      rounded: [{ rounded: ["frame", "tile", "card", "control", "chip", "sheet", "pill", "action"] }],
      shadow: [{ shadow: ["float"] }],
    },
  },
});

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
