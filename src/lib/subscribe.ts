// Newsletter sign-ups are POSTed as JSON ({ email, source }) to the endpoint in VITE_SUBSCRIBE_ENDPOINT,
// e.g. a Mailchimp/Brevo/Formspree/Zapier webhook or a Supabase edge function.
const endpoint = import.meta.env.VITE_SUBSCRIBE_ENDPOINT as string | undefined;

export const subscribe = async (email: string, source: string) => {
  if (!endpoint) {
    if (import.meta.env.DEV) {
      console.info("[subscribe] VITE_SUBSCRIBE_ENDPOINT is not set; lead not stored:", { email, source });
      return;
    }
    throw new Error("Subscriptions are not configured");
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, source, subscribedAt: new Date().toISOString() }),
  });
  if (!res.ok) throw new Error(`Subscription failed (${res.status})`);
};

export interface TasteSignup {
  email: string;
  firstName?: string;
  /** Whether the person wants matched property recommendations and/or the journal. */
  topics: ("property_matches" | "journal")[];
  consentText: string;
  profile: { primary: string; secondary?: string; affinity: number };
  /** Full trait vector, so future property recommendations can use more than the label. */
  taste: Record<string, number>;
  answers: Record<string, string[]>;
  source: string;
  attribution: Record<string, string | undefined>;
  inviteVariant: string;
}

/**
 * Sends a quiz-backed signup to the same endpoint as `subscribe`. The consent timestamp and the exact
 * consent wording are stored with the record so consent can be evidenced later.
 */
export const subscribeWithTaste = async (signup: TasteSignup) => {
  const payload = { ...signup, consent: { marketing: true, text: signup.consentText, at: new Date().toISOString() }, subscribedAt: new Date().toISOString() };
  if (!endpoint) {
    if (import.meta.env.DEV) {
      console.info("[subscribe] VITE_SUBSCRIBE_ENDPOINT is not set; lead not stored:", payload);
      return;
    }
    throw new Error("Subscriptions are not configured");
  }
  const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error(`Subscription failed (${res.status})`);
};
