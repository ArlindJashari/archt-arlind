import { askLink } from "@/lib/features";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { format } from "date-fns";
import type { Villa } from "@/data/villas";
import { bookingHref, nightsOf, openBooking, quote, stayLabel, stayPhase, type StayPhase } from "@/lib/booking";
import { OFF_SEASON_DISCOUNT } from "@/lib/search";
import { Button, Text } from "@/design-system";
import type { StayState } from "@/components/villa/useStay";

/**
 * The villa page's invitation to stay, saying what fits where the guest is:
 * - no dates yet: ask for them (naming the quiet-season month when they came from that offer);
 * - an arrival only: ask for the day they leave;
 * - both dates: their stay written out (dates, nights, guests, total) and one step to send it;
 * - a request already sent this visit (and the stay unchanged since): say it is with us, and what happens next.
 */

const euros = (n: number) => `€${n.toLocaleString()}`;
const guestsLabel = (n: number) => `${n} ${n === 1 ? "guest" : "guests"}`;

const Concierge = ({ main }: { main?: boolean }) => (
  <Button asChild variant={main ? "solid" : "outline"} size="lg">
    <Link to={askLink.to}>
      {askLink.label}
      {main && <ArrowRight className="size-4" />}
    </Link>
  </Button>
);

/** The stay, as a short list of what was chosen: "Dates  12 Jul – 19 Jul". */
const Summary = ({ rows }: { rows: [string, ReactNode][] }) => (
  <dl className="grid w-full grid-cols-2 gap-x-6 gap-y-4 border-y border-ink/15 py-5">
    {rows.map(([term, value]) => (
      <div key={term}>
        <Text as="dt" variant="caption" tone="inherit" className="opacity-60">
          {term}
        </Text>
        <Text as="dd" variant="small" weight="semibold" tone="inherit" className="mt-1 tabular-nums">
          {value}
        </Text>
      </div>
    ))}
  </dl>
);

export const StayInvite = ({ villa, state, offerMonth }: { villa: Villa; state: StayState; offerMonth?: string }) => {
  const { stay, requested } = state;
  const phase = stayPhase(stay, requested);
  const price = quote(villa, stay);

  const content: Record<StayPhase, { label: string; headline: string; body: ReactNode; actions: ReactNode }> = {
    open: {
      label: "Stay here",
      headline: "Tell us your dates, and we'll prepare the house for you.",
      body: (
        <>
          <p>A curator who knows {villa.name} replies within 24 hours, with the house's availability and everything it can arrange for your stay.</p>
          {offerMonth && <p>Arrive in {offerMonth}, the house's quiet season, and the stay is {Math.round(OFF_SEASON_DISCOUNT * 100)}% less.</p>}
        </>
      ),
      actions: (
        <>
          <Button size="lg" onClick={openBooking}>
            Choose your dates
            <ArrowRight className="size-4" />
          </Button>
          <Concierge />
        </>
      ),
    },
    arriving: {
      label: "Your stay",
      headline: `Arriving ${stay.from ? format(stay.from, "d MMMM") : ""}. When would you like to leave?`,
      body: <p>Pick the day you leave and we'll price the stay for you, for {guestsLabel(stay.guests)}.</p>,
      actions: (
        <>
          <Button size="lg" onClick={openBooking}>
            Choose your last day
            <ArrowRight className="size-4" />
          </Button>
          <Concierge />
        </>
      ),
    },
    dated: {
      label: "Your stay",
      headline: `Your stay at ${villa.name} is ready to send.`,
      body: (
        <>
          <Summary
            rows={[
              ["Dates", stayLabel(stay)],
              ["Nights", nightsOf(stay)],
              ["Guests", stay.guests],
              ["Total", price ? <>{euros(price.total)}{price.offSeason && <span className="font-normal opacity-60"> · −{Math.round(OFF_SEASON_DISCOUNT * 100)}%</span>}</> : "On request"],
            ]}
          />
          <p>A curator who knows the house confirms availability within 24 hours. Sending it books nothing yet: you decide once you've heard from us.</p>
        </>
      ),
      actions: (
        <>
          <Button asChild size="lg">
            <Link to={bookingHref(villa, stay)}>
              Send your request
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button variant="outline" size="lg" onClick={openBooking}>
            Change dates
          </Button>
        </>
      ),
    },
    requested: {
      label: "Request sent",
      headline: "Your request is with us.",
      body: requested && (
        <p>
          A curator who knows {villa.name} is checking {requested.from ? stayLabel(requested) : "the house"} for {guestsLabel(requested.guests)}, and will reply within 24 hours. Anything you'd like
          arranged in the meantime, just let us know.
        </p>
      ),
      actions: (
        <>
          <Concierge main />
          <Button variant="outline" size="lg" onClick={openBooking}>
            Plan different dates
          </Button>
        </>
      ),
    },
  };
  const { label, headline, body, actions } = content[phase];

  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center gap-6 px-gutter py-16 text-center md:py-24">
      <Text as="p" variant="small" tone="soft">
        {label}
      </Text>
      <Text as="h2" variant="lead" balance>
        {headline}
      </Text>
      <Text as="div" variant="small" tone="soft" className="flex w-full flex-col gap-4">
        {body}
      </Text>
      <div className="flex flex-wrap justify-center gap-2">
        {actions}
        <Button asChild variant="outline" size="lg">
          <Link to={`/contact?villa=${villa.id}`}>Make an inquiry</Link>
        </Button>
      </div>
    </section>
  );
};
