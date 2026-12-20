import { conciergeOpen } from "@/lib/features";

export const navLinks = [
  { to: "/quiz/play", label: "Discover your identity" },
  { to: "/profiles", label: "The eight identities" },
  ...(conciergeOpen ? [{ to: "/concierge", label: "Concierge" }] : []),
  { to: "/philosophy", label: "Our Philosophy" },
];
