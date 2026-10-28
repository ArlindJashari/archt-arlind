import { cn } from "../cn";

// A hand-torn paper edge, drawn once at load in a 1000 x 100 box and stretched to the footer's width.
// Layered waves (broad, medium, fine) plus a little seeded noise, joined with smooth curves so the edge
// undulates like torn paper instead of zig-zagging.
const edgePoints = (offset: number, seed: number) => {
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
  const pts: [number, number][] = [];
  for (let x = -20; x <= 1020; x += 18) {
    const y = 72 + offset + 11 * Math.sin(x / 150 + 0.8) + 5 * Math.sin(x / 47 + 2) + 1.8 * Math.sin(x / 11 + 1) + rand() * 2.4;
    pts.push([x, y]);
  }
  return pts;
};

/** Closed shape: the top of the box, then the edge drawn right to left as a Catmull-Rom curve. */
const edgePath = (pts: [number, number][]) => {
  const p = [...pts].reverse();
  let d = `M-20,-10 H1020 V${p[0][1].toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const [p0, p1, p2, p3] = [p[Math.max(i - 1, 0)], p[i], p[i + 1], p[Math.min(i + 2, p.length - 1)]];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return `${d} Z`;
};

const paperEdge = edgePath(edgePoints(0, 7));
/**
 * The bottom of a page torn like paper. Hang it from the bottom of the page content
 * (`absolute inset-x-0 top-full`) so it overlaps whatever is revealed underneath, e.g. the footer's meadow.
 */
export const TornEdge = ({ className }: { className?: string }) => (
  <svg aria-hidden viewBox="0 0 1000 100" preserveAspectRatio="none" className={cn("pointer-events-none block h-28 w-full overflow-visible text-canvas md:h-40 lg:h-48", className)}>
    <path d={paperEdge} fill="currentColor" />
  </svg>
);
