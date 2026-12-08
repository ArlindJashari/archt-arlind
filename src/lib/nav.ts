import { conciergeOpen } from "@/lib/features";

export const navLinks = [
  { to: "/collections", label: "Collections" },
  { to: "/quiz/play", label: "Taste Quiz" },
  // Hidden while the concierge service is paused (see lib/features).
  ...(conciergeOpen ? [{ to: "/concierge", label: "Concierge" }] : []),
  { to: "/philosophy", label: "Our Philosophy" },
];
