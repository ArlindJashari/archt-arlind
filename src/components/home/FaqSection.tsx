import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Button, Container, Section, SectionHeader, Text, cn } from "@/design-system";

const faqs = [
  {
    q: "How do you choose the villas?",
    a: "We visit each one and check it against five criteria: architecture, design language, atmosphere, spatial experience and hospitality. A house has to meet all five to join the collection.",
  },
  {
    q: "What is included with a stay?",
    a: "It depends on the house, so each villa's page has its own list. If you need something in particular, ask before you book. We'll check with the house and reply within 24 hours.",
  },
  {
    q: "How does the taste quiz work?",
    a: "You answer seven questions, most of them by picking photos. It takes about two minutes. We use your answers to suggest villas you'll probably like.",
  },
  {
    q: "Are the villas suitable for families?",
    a: "Many are. Look under Family Sanctuary, or tell us who's coming and we'll suggest houses with enough room.",
  },
  {
    q: "How do I book or check availability?",
    a: "Send us your dates from any villa's page, or from Plan my stay. We'll tell you within 24 hours whether the house is free and what happens next.",
  },
];

const FaqRow = ({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) => {
  const id = useId();
  return (
    <div className="overflow-hidden rounded-card bg-canvas-sunk">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className={cn(
          "flex w-full items-center justify-between gap-4 px-6 pt-5 text-left text-body font-medium transition-[padding] duration-base ease-ds-out max-sm:px-4",
          "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink",
          open ? "pb-2" : "pb-5"
        )}
      >
        {q}
        <ArrowDown aria-hidden className={cn("size-4 shrink-0 transition-transform duration-base ease-ds-out", open && "rotate-180")} />
      </button>
      {/* grid-rows 0fr -> 1fr animates the height without measuring it */}
      <div id={id} role="region" className={cn("grid transition-[grid-template-rows] duration-base ease-ds-out", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="overflow-hidden">
          <Text tone="soft" className="px-6 pb-5 max-sm:px-4">
            {a}
          </Text>
        </div>
      </div>
    </div>
  );
};

/** FAQ: one centred column, the statement, the accordion and a line inviting a direct question. */
const FaqSection = () => {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <Section>
      <Container className="flex max-w-4xl flex-col">
        <SectionHeader align="center" label="FAQ" title="Questions people ask before they book" />

        <div className="flex flex-col gap-2">
          {faqs.map((f, i) => (
            <FaqRow key={f.q} q={f.q} a={f.a} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
          ))}
        </div>

        <div className="mt-stack flex flex-col items-center justify-center gap-4 text-center sm:flex-row">
          <Text variant="body" tone="soft">
            Something else? We reply within 24 hours.
          </Text>
          <Button asChild variant="outline">
            <Link to="/contact">
              Ask us
              <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        </div>
      </Container>
    </Section>
  );
};

export default FaqSection;
