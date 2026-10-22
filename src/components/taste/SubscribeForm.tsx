import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { z } from "zod";
import { Button, Field, Text, TextField, cn } from "@/design-system";
import type { TasteResult } from "@/lib/taste-engine";
import type { Answers } from "@/lib/taste-engine";
import { subscribeWithTaste } from "@/lib/subscribe";
import { getAttribution, getInviteVariant, track } from "@/lib/analytics";

const CONSENT_TEXT =
  "Yes, email me from Archtaste, including curated properties matched to my taste profile as the collection grows. I can unsubscribe at any time.";

const schema = z.object({ email: z.string().trim().email("Enter a valid email address").max(254) });

export interface SubscribeFormProps {
  result: TasteResult;
  answers: Answers;
  className?: string;
}

type Topic = "property_matches" | "journal";

const SUBSCRIBED_KEY = "archtaste:subscribed";

export const SubscribeForm = ({ result, answers, className }: SubscribeFormProps) => {
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [consent, setConsent] = useState(false);
  const [topics, setTopics] = useState<Topic[]>(["property_matches"]);
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">(() => {
    try {
      return localStorage.getItem(SUBSCRIBED_KEY) === result.primary.id ? "done" : "idle";
    } catch {
      return "idle";
    }
  });
  const [errors, setErrors] = useState<{ email?: string; consent?: string; form?: string }>({});

  const toggleTopic = (t: Topic) => setTopics((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (honeypot) return; // a bot filled the hidden field; pretend success
    const parsed = schema.safeParse({ email });
    const next: typeof errors = {};
    if (!parsed.success) next.email = parsed.error.issues[0].message;
    if (!consent) next.consent = "Please confirm you'd like to hear from us.";
    setErrors(next);
    if (next.email || next.consent) return;

    setStatus("sending");
    try {
      await subscribeWithTaste({
        email: parsed.data!.email,
        firstName: firstName.trim() || undefined,
        topics: topics.length ? topics : ["property_matches"],
        consentText: CONSENT_TEXT,
        profile: { primary: result.primary.id, secondary: result.secondary?.id, affinity: Number(result.ranking[0].affinity.toFixed(3)) },
        taste: Object.fromEntries(Object.entries(result.vector).map(([k, v]) => [k, Number((v ?? 0).toFixed(2))])),
        answers,
        source: "quiz-result",
        attribution: getAttribution(),
        inviteVariant: getInviteVariant(),
      });
      try {
        localStorage.setItem(SUBSCRIBED_KEY, result.primary.id);
      } catch {
        /* ignore */
      }
      track("subscribe_submit", { profile: result.primary.id, variant: getInviteVariant(), topics: topics.join("+") });
      setStatus("done");
    } catch {
      setStatus("error");
      setErrors({ form: "We couldn't save your sign-up just now. Please try again in a moment." });
    }
  };

  if (status === "done") {
    return (
      <div className={cn("rounded-tile bg-canvas-sunk p-6 md:p-8", className)} role="status">
        <span className="mb-4 flex size-9 items-center justify-center rounded-full bg-ink text-canvas">
          <Check className="size-4" strokeWidth={3} />
        </span>
        <Text variant="title">You're on the list.</Text>
        <Text variant="body" tone="soft" className="mt-2 max-w-md">
          We've saved your taste profile, {result.primary.name}
          {result.secondary ? `, with a streak of ${result.secondary.name}` : ""}. When Archtaste opens its first collection, the places that match it will reach you first.
        </Text>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className={cn("rounded-tile bg-canvas-sunk p-6 md:p-8", className)} aria-labelledby="subscribe-title">
      <Text id="subscribe-title" as="h2" variant="headline" balance>
        Your taste has been discovered. Now discover the places that match it.
      </Text>
      <Text variant="body" tone="soft" className="mt-3 max-w-xl">
        We're curating Archtaste's first collection of exceptional places. Leave your email and we'll write when it opens, with properties chosen around your architecture, atmosphere and travel style.
      </Text>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Field label="Email" error={errors.email}>
          {(p) => <TextField {...p} type="email" name="email" autoComplete="email" inputMode="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />}
        </Field>
        <Field label="First name (optional)">
          {(p) => <TextField {...p} type="text" name="firstName" autoComplete="given-name" placeholder="Your first name" value={firstName} onChange={(e) => setFirstName(e.target.value)} maxLength={60} />}
        </Field>
      </div>

      {/* Honeypot: invisible to people, tempting to bots. */}
      <input tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} className="absolute -left-[9999px] h-0 w-0 opacity-0" />

      <fieldset className="mt-5">
        <legend className="text-small font-semibold">What would you like to hear about?</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {(
            [
              ["property_matches", "Properties matched to my taste"],
              ["journal", "New profiles and the journal"],
            ] as [Topic, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={topics.includes(key)}
              onClick={() => toggleTopic(key)}
              className={cn(
                "rounded-chip border px-3 py-1.5 text-caption font-semibold transition-colors duration-base",
                topics.includes(key) ? "border-ink bg-ink text-canvas" : "border-ink/15 hover:border-ink/40"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-5">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            aria-invalid={Boolean(errors.consent)}
            className="mt-1 size-4 shrink-0 accent-ink"
          />
          <span className="text-caption leading-relaxed text-ink-soft">{CONSENT_TEXT}</span>
        </label>
        {errors.consent && (
          <Text variant="caption" tone="inherit" className="mt-2 text-danger" role="alert">
            {errors.consent}
          </Text>
        )}
      </div>

      {errors.form && (
        <Text variant="caption" tone="inherit" className="mt-4 text-danger" role="alert">
          {errors.form}
        </Text>
      )}

      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center">
        <Button type="submit" size="lg" disabled={status === "sending"} className="w-full md:w-auto">
          {status === "sending" ? "Saving…" : "Notify me"}
        </Button>
        <Text variant="caption" tone="subtle">
          Your result stays visible whether or not you subscribe. We save your profile with your email so recommendations can be tailored. No spam, no sharing.
        </Text>
      </div>
    </form>
  );
};
