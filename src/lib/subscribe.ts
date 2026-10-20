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
