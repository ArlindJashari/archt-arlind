import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Button, Text, cn } from "@/design-system";
import { Board, r } from "./board";

const faqs = [
  {
    q: "How do you choose the villas?",
    a: "Every villa is visited in person and assessed against five criteria: architecture, design language, atmosphere, spatial experience and hospitality. Only homes that meet all five join the collection.",
  },
  {
    q: "What is included with a stay?",
    a: "Each villa's page lists what the house includes, from its pool to its kitchen. If something matters to you, ask us before you book: we check it with the house and reply within 24 hours.",
  },
  {
    q: "How does the spatial identity quiz work?",
    a: "Twelve visual scenes, about two minutes. Your choices reveal one of eight spatial identities, then we curate a short list of villas whose architecture and atmosphere fit it.",
  },
  {
    q: "Are the villas suitable for families?",
    a: "Many are. Look for the Family Sanctuary identity, or tell us who's travelling and we'll suggest homes with the right space.",
  },
  {
    q: "How do I book or check availability?",
    a: "Send an enquiry from any villa or from the Plan My Stay page. Our team replies within 24 hours with availability and next steps.",
  },
];

const FaqRow = ({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) => {
  const id = useId();
  return (
    <div className="overflow-hidden bg-canvas-sunk/60" style={{ borderRadius: 0 }}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className="flex w-full items-center justify-between text-left font-medium focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink"
        style={{ padding: `${r(24)} ${r(24)} ${open ? r(10) : r(24)}`, gap: r(16), fontSize: r(18), lineHeight: 1.3, letterSpacing: "-0.03em", transition: "padding var(--ds-dur-base) var(--ds-ease-out)" }}
      >
        {q}
        <ArrowDown aria-hidden className={cn("shrink-0 transition-transform duration-base ease-ds-out", open && "rotate-180")} style={{ width: r(16), height: r(16) }} />
      </button>
      {/* grid-rows 0fr -> 1fr animates the height without measuring it */}
      <div id={id} role="region" className={cn("grid transition-[grid-template-rows] duration-base ease-ds-out", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="overflow-hidden">
          <p className="text-ink/70" style={{ padding: `0 ${r(24)} ${r(22)}`, fontSize: r(15), lineHeight: 1.45, maxWidth: r(860) }}>
            {a}
          </p>
        </div>
      </div>
    </div>
  );
};

/** FAQ: one centred column, the statement, the accordion and a line inviting a direct question. */
const FaqSection = () => {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <Board>
      <div className="mx-auto flex flex-col items-center text-center" style={{ maxWidth: r(860) }}>
        <span className="inline-flex items-center bg-canvas-sunk/60 font-medium" style={{ height: r(34), padding: `0 ${r(16)}`, fontSize: r(14), letterSpacing: "-0.03em" }}>
          FAQ
        </span>
        <h2 className="mt-[calc(24*var(--r))] text-balance text-[length:calc(34*var(--r))] font-medium min-[1200px]:text-[length:calc(42*var(--r))]" style={{ lineHeight: 1.1, letterSpacing: "-0.06em" }}>
          Everything you need to know before you book — <span className="text-ink/70">from our villas to your arrival.</span>
        </h2>

        <div className="flex w-full flex-col text-left" style={{ gap: r(8), marginTop: r(42) }}>
          {faqs.map((f, i) => (
            <FaqRow key={f.q} q={f.q} a={f.a} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
          ))}
        </div>

        <div className="flex flex-col items-center sm:flex-row" style={{ marginTop: r(32), gap: r(16) }}>
          <Text variant="body" tone="soft">
            Didn't find your answer? Our team replies within 24 hours.
          </Text>
          <Button asChild shape="pill" variant="outline">
            <Link to="/contact">
              Ask us
              <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </Board>
  );
};

export default FaqSection;
