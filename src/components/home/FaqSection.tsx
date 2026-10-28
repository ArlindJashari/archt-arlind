import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { photos } from "@/data/taste/imagery";
import { cn } from "@/design-system";
import { Board, SectionIntro, r } from "./board";

// Warm, golden-hour photography, matching the mood of the rest of the page.
const photo = photos.safariTent;

const faqs = [
  {
    q: "How do you choose the villas?",
    a: "Every villa is visited in person and assessed against five criteria: architecture, design language, atmosphere, spatial experience and hospitality. Only homes that meet all five join the collection.",
  },
  {
    q: "What is included with a stay?",
    a: "Every stay comes with a dedicated concierge. A private chef, transfers, wellness or excursions can be arranged on request.",
  },
  {
    q: "How does the taste quiz work?",
    a: "Twelve images, about two minutes. Your choices build a profile of your architectural taste, which we use to suggest villas that fit it.",
  },
  {
    q: "Are the villas suitable for families?",
    a: "Many are. Look for the Family Sanctuary taste, or tell us who's travelling and we'll suggest homes with the right space.",
  },
  {
    q: "How do I book or check availability?",
    a: "Send an enquiry from any villa or from the Plan My Stay page. Our team replies within 24 hours with availability and next steps.",
  },
];

const FaqRow = ({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) => {
  const id = useId();
  return (
    <div className="overflow-hidden bg-canvas-sunk/60" style={{ borderRadius: r(12) }}>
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

/** FAQ: accordion and a photo card inviting a direct question. Matches the reference at both its tablet and desktop layouts. */
const FaqSection = () => {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <Board>
      <SectionIntro label="FAQ">
        Everything you need to know before you book — <span className="text-ink/70">from our villas to your arrival.</span>
      </SectionIntro>

      {/* Questions then the help card below 1200px; help card left and questions right above. */}
      <div className="mt-[calc(42*var(--r))] flex flex-col gap-[calc(12*var(--r))] min-[1200px]:grid min-[1200px]:grid-cols-[452fr_904fr]">
        <div className="flex flex-col min-[1200px]:order-2" style={{ gap: r(8) }}>
          {faqs.map((f, i) => (
            <FaqRow key={f.q} q={f.q} a={f.a} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
          ))}
        </div>

        <Link to="/contact" className="group relative block overflow-hidden min-[1200px]:order-1" style={{ height: r(389), borderRadius: r(24) }}>
          <img data-parallax src={photo.src} alt={photo.alt} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-slow ease-ds-out group-hover:scale-105" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-deep/85 to-transparent" style={{ height: r(225) }} />
          <span className="absolute right-[calc(24*var(--r))] top-[calc(24*var(--r))] grid place-items-center rounded-full bg-canvas text-ink min-[1200px]:bottom-[calc(24*var(--r))] min-[1200px]:top-auto" style={{ width: r(42), height: r(42) }}>
            <ArrowUpRight style={{ width: r(16), height: r(16) }} />
          </span>
          <div className="absolute text-on-image min-[1200px]:max-w-[calc(290*var(--r))]" style={{ left: r(24), bottom: r(24) }}>
            <p className="text-[length:calc(22*var(--r))] font-medium min-[1200px]:text-[length:calc(20*var(--r))] min-[1200px]:font-normal" style={{ lineHeight: 1.2, letterSpacing: "-0.03em" }}>
              Didn't find your answer?
            </p>
            <p className="font-medium opacity-90" style={{ marginTop: r(8), fontSize: r(16), lineHeight: 1.3 }}>
              Our team is here to help. Write to us and we'll reply shortly.
            </p>
          </div>
        </Link>
      </div>
    </Board>
  );
};

export default FaqSection;
