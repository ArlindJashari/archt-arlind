/**
 * Minimal event tracking for the launch funnel and the email-invite experiment.
 * Forwards to whichever analytics is on the page (Plausible, GA4 via gtag, or a dataLayer) and does nothing otherwise.
 * No personal data is ever included in event properties.
 */
type Props = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: Props }) => void;
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export type InviteVariant = "early" | "late";
const VARIANT_KEY = "archtaste:invite-variant";

/** Stable per-browser assignment: "early" shows the email invite right under the reveal, "late" after the share card. */
export const getInviteVariant = (): InviteVariant => {
  try {
    const saved = localStorage.getItem(VARIANT_KEY);
    if (saved === "early" || saved === "late") return saved;
    const assigned: InviteVariant = Math.random() < 0.5 ? "early" : "late";
    localStorage.setItem(VARIANT_KEY, assigned);
    return assigned;
  } catch {
    return "late";
  }
};

export const track = (event: string, props: Props = {}) => {
  if (import.meta.env.DEV) console.debug("[track]", event, props);
  try {
    window.plausible?.(event, { props });
    window.gtag?.("event", event, props);
    window.dataLayer?.push({ event, ...props });
  } catch {
    /* analytics must never break the app */
  }
};

/** First-touch attribution: where did this visitor come from (Instagram bio, a shared card, ...)? */
export const captureAttribution = () => {
  try {
    const q = new URLSearchParams(window.location.search);
    const keys = ["utm_source", "utm_medium", "utm_campaign", "ref"] as const;
    if (!keys.some((k) => q.get(k))) return;
    const existing = JSON.parse(localStorage.getItem("archtaste:attribution") ?? "null");
    if (existing) return;
    localStorage.setItem("archtaste:attribution", JSON.stringify(Object.fromEntries(keys.map((k) => [k, q.get(k) ?? undefined]))));
  } catch {
    /* ignore */
  }
};

export const getAttribution = (): Record<string, string | undefined> => {
  try {
    return JSON.parse(localStorage.getItem("archtaste:attribution") ?? "{}");
  } catch {
    return {};
  }
};
