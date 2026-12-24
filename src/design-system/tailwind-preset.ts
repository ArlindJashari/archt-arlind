import type { Config } from "tailwindcss";

const channel = (name: string) => `rgb(var(--ds-${name}) / <alpha-value>)`;

/**
 * Maps the CSS tokens in tokens.css onto Tailwind. Registered in tailwind.config.ts.
 * Names are semantic (what it is for), never literal (what it looks like).
 */
const preset: Partial<Config> = {
  theme: {
    extend: {
      colors: {
        backdrop: channel("backdrop"),
        canvas: { DEFAULT: channel("canvas"), sunk: channel("canvas-sunk") },
        brand: channel("brand"),
        strip: channel("strip"),
        "on-strip": channel("on-strip"),
        deep: channel("deep"),
        ink: {
          DEFAULT: channel("ink"),
          soft: channel("ink-soft"),
          subtle: channel("ink-subtle"),
          ghost: channel("ink-ghost"),
        },
        "on-deep": channel("on-deep"),
        "on-image": channel("on-image"),
        night: channel("night"),
        clay: channel("clay"),
        danger: channel("danger"),
      },
      borderRadius: {
        frame: "var(--ds-radius-frame)",
        tile: "var(--ds-radius-tile)",
        card: "var(--ds-radius-card)",
        control: "var(--ds-radius-control)",
        chip: "var(--ds-radius-chip)",
        sheet: "var(--ds-radius-sheet)",
        pill: "var(--ds-radius-pill)",
        action: "var(--ds-radius-action)",
      },
      fontSize: {
        "display-xl": ["var(--ds-text-display-xl)", { lineHeight: "1.1", letterSpacing: "0", fontWeight: "400" }],
        display: ["var(--ds-text-display)", { lineHeight: "1.25", letterSpacing: "0", fontWeight: "400" }],
        headline: ["var(--ds-text-headline)", { lineHeight: "1.25", letterSpacing: "0", fontWeight: "400" }],
        menu: ["var(--ds-text-menu)", { lineHeight: "1.25", letterSpacing: "0", fontWeight: "400" }],
        lead: ["var(--ds-text-lead)", { lineHeight: "1.3", letterSpacing: "0", fontWeight: "400" }],
        title: ["var(--ds-text-title)", { lineHeight: "1.3", letterSpacing: "0", fontWeight: "400" }],
        body: ["var(--ds-text-body)", { lineHeight: "1.55", letterSpacing: "0", fontWeight: "400" }],
        small: ["var(--ds-text-small)", { lineHeight: "1.3", letterSpacing: "0", fontWeight: "400" }],
        caption: ["var(--ds-text-caption)", { lineHeight: "1.45", letterSpacing: "0", fontWeight: "400" }],
        nav: ["var(--ds-text-nav)", { lineHeight: "1.35", letterSpacing: "0", fontWeight: "400" }],
        banner: ["var(--ds-text-banner)", { lineHeight: "1.4", letterSpacing: "0", fontWeight: "400" }],
        micro: ["var(--ds-text-micro)", { lineHeight: "1.2", letterSpacing: "0.02em", fontWeight: "500" }],
      },
      letterSpacing: { eyebrow: "0.12em" },
      spacing: {
        gutter: "var(--ds-gutter)",
        section: "var(--ds-section-y)",
        block: "var(--ds-block-y)",
        stack: "var(--ds-stack-y)",
      },
      maxWidth: { container: "var(--ds-container)" },
      boxShadow: { float: "var(--ds-shadow-float)" },
      transitionDuration: {
        fast: "var(--ds-dur-fast)",
        base: "var(--ds-dur-base)",
        slow: "var(--ds-dur-slow)",
      },
      transitionTimingFunction: {
        "ds-out": "var(--ds-ease-out)",
        "ds-in": "var(--ds-ease-in)",
      },
      zIndex: {
        nav: "var(--ds-z-nav)",
        overlay: "var(--ds-z-overlay)",
        toast: "var(--ds-z-toast)",
      },
      keyframes: {
        "ds-caret": { "50%": { opacity: "0" } },
        "ds-rise": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        // A message popping in: rises and grows from its corner (set transform-origin on the element).
        // A photograph settling in: a slow push back from slightly close.
        "ds-drift": {
          "0%": { transform: "scale(1.08)" },
          "100%": { transform: "scale(1)" },
        },
        // A band of words running sideways forever (its content is doubled, so -50% loops seamlessly).
        "ds-marquee": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "ds-pop": {
          "0%": { opacity: "0", transform: "translateY(8px) scale(0.92)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        // A wash of colour breathing: it reaches further down the page and draws back, softening as it
        // goes (set transform-origin at the top). Slow and endless, never asking to be looked at.
        "ds-breathe": {
          "0%": { transform: "scaleY(1)", opacity: "1" },
          "100%": { transform: "scaleY(1.32)", opacity: "0.7" },
        },
        // A soft glow wandering slowly from side to side and back, a little larger as it crosses the middle.
        "ds-wander": {
          "0%": { transform: "translateX(-18%) scale(1)" },
          "50%": { transform: "translateX(4%) scale(1.12)" },
          "100%": { transform: "translateX(18%) scale(1)" },
        },
        // One dot of a typing indicator; stagger three dots with animation-delay.
        "ds-typing": {
          "0%, 60%, 100%": { opacity: "0.35", transform: "translateY(0)" },
          "30%": { opacity: "1", transform: "translateY(-25%)" },
        },
      },
      animation: {
        "ds-caret": "ds-caret 1.1s steps(1) infinite",
        "ds-rise": "ds-rise var(--ds-dur-slow) var(--ds-ease-out) both",
        "ds-pop": "ds-pop var(--ds-dur-base) var(--ds-ease-out) both",
        "ds-drift": "ds-drift 14s var(--ds-ease-out) both",
        "ds-marquee": "ds-marquee 40s linear infinite",
        "ds-typing": "ds-typing 1.2s ease-in-out infinite",
        "ds-breathe": "ds-breathe 7s ease-in-out infinite alternate",
        "ds-wander": "ds-wander 13s ease-in-out infinite alternate",
      },
    },
  },
};

export default preset;
