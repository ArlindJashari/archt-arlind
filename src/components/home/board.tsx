import type { ReactNode } from "react";
import { Container } from "@/design-system";

/**
 * Shared frame for the reference-matched home sections (Ready, FAQ).
 * Content is drawn on a board measured from the reference: 940 units wide below 1200px, 1368 units from 1200px up
 * (where the layout switches to columns). --r is one board unit (floored at 1px on the stacked layout, 0.8px on desktop).
 */
export const r = (n: number) => `calc(${n} * var(--r))`;

export const Board = ({ children }: { children: ReactNode }) => (
  <section className="bg-canvas text-ink">
    <Container>
      <div style={{ containerType: "inline-size" }}>
        <div className="py-[calc(64*var(--r))] [--r:max(1px,calc(100cqw/940))] min-[1200px]:py-[calc(96*var(--r))] min-[1200px]:[--r:max(0.8px,calc(100cqw/1368))]">
          {children}
        </div>
      </div>
    </Container>
  </section>
);

/** Pill label and two-tone statement. Stacked below 1200px; side by side above (statement starts 538 units in). */
export const SectionIntro = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="min-[1200px]:grid min-[1200px]:grid-cols-[calc(538*var(--r))_1fr]">
    <span className="inline-flex w-fit items-center self-start rounded-full bg-canvas-sunk/60 font-medium" style={{ height: r(34), padding: `0 ${r(16)}`, fontSize: r(14), letterSpacing: "-0.03em" }}>
      {label}
    </span>
    <h2
      className="mt-[calc(24*var(--r))] max-w-[calc(720*var(--r))] text-[length:calc(34*var(--r))] font-medium min-[1200px]:mt-0 min-[1200px]:max-w-[calc(830*var(--r))] min-[1200px]:text-[length:calc(42*var(--r))]"
      style={{ lineHeight: 1.1, letterSpacing: "-0.06em" }}
    >
      {children}
    </h2>
  </div>
);
