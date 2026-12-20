import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { conciergeOpen } from "@/lib/features";
import { subscribe } from "@/lib/subscribe";
import { photos } from "@/data/taste/imagery";
import { Container, LogoMark, Text } from "@/design-system";

/** In contrast with the page (black under a light page, white under a dark one): three plain columns of links beside the newsletter, then a foot row with the mark centred. */

const columns: { to?: string; label: string }[][] = [
  [
    { to: "/philosophy", label: "Our philosophy" },
    { to: "/journal", label: "Journal" },
    { to: "/quiz/play", label: "Discover your identity" },
    { to: "/profiles", label: "The eight identities" },
  ],
  [
    { to: "/collections", label: "The full collection" },
    ...(conciergeOpen ? [{ to: "/concierge", label: "Concierge" }] : []),
    { to: "/contact", label: "Plan my stay" },
    { to: "/contact?topic=property", label: "List your villa" },
  ],
  [
    { to: "/contact", label: "Contact us" },
    // No legal pages yet: listed, not linked.
    { label: "Privacy" },
    { label: "Terms" },
    { label: "Cookies" },
  ],
];

const linkClass = "inline-block py-1.5 text-small underline-offset-4 hover:underline";

const Newsletter = () => {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState("loading");
    try {
      await subscribe(email.trim(), "footer");
      setState("done");
      setEmail("");
    } catch {
      setState("error");
    }
  };

  return (
    <div className="flex items-start gap-4 border-canvas/15 max-lg:border-t max-lg:pt-8 lg:flex-row-reverse lg:gap-8">
      <img src={photos.earthCourtyard.src} alt="" loading="lazy" className="size-24 shrink-0 object-cover lg:size-32" />
      <div className="min-w-0 flex-1">
        <Text variant="title" as="h2" tone="inherit">
          Our newsletter
        </Text>
        <Text variant="small" tone="inherit" className="mt-2 max-w-xs">
          Be the first to hear about new villas and stories from the journal.
        </Text>
        <form onSubmit={submit} className="mt-3 flex max-w-xs items-center gap-3 border-b border-canvas/40 focus-within:border-canvas">
          <input
            type="email"
            required
            autoComplete="email"
            aria-label="Email address"
            placeholder="Your email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setState("idle");
            }}
            className="h-11 min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-canvas/60 sm:text-small"
          />
          <button type="submit" disabled={state === "loading"} className="h-11 shrink-0 text-small font-semibold disabled:opacity-50">
            Subscribe
          </button>
        </form>
        <p role="status" className="mt-2 text-caption">
          {state === "done" ? "Thank you. You're on the list." : state === "error" ? "Something went wrong. Please try again." : ""}
        </p>
      </div>
    </div>
  );
};

const Footer = () => (
  <footer className="relative bg-ink text-canvas">
    <Container className="py-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] lg:gap-16">
        <nav aria-label="Footer" className="grid grid-cols-3 gap-4 lg:max-w-2xl">
          {columns.map((links, i) => (
            <ul key={i} className="flex flex-col max-sm:[&:nth-child(2)]:items-center max-sm:[&:nth-child(2)]:text-center max-sm:[&:nth-child(3)]:items-end max-sm:[&:nth-child(3)]:text-right">
              {links.map((l) => (
                <li key={l.label}>
                  {l.to ? (
                    <Link to={l.to} className={linkClass}>
                      {l.label}
                    </Link>
                  ) : (
                    <span className="inline-block py-1.5 text-small">{l.label}</span>
                  )}
                </li>
              ))}
            </ul>
          ))}
        </nav>
        <Newsletter />
      </div>

      <div className="mt-10 grid items-center gap-4 border-canvas/15 text-center max-sm:border-t max-sm:pt-8 sm:grid-cols-3">
        <Text variant="small" tone="inherit" className="max-sm:order-2 sm:text-left">
          © 2026 archtaste
        </Text>
        <Link to="/" aria-label="archtaste home" className="flex min-h-11 items-center justify-center">
          <LogoMark className="h-9" />
        </Link>
        <Text variant="small" tone="inherit" className="max-sm:order-3 sm:text-right">
          Villas chosen in person
        </Text>
      </div>
    </Container>
  </footer>
);

export default Footer;
