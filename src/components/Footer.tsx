import { conciergeOpen } from "@/lib/features";
import { Link } from "react-router-dom";
import { Container, Logo, Text } from "@/design-system";
import meadow from "@/assets/footer-meadow.jpg";

const columns: { title: string; links: { to?: string; label: string }[] }[] = [
  {
    title: "Discover",
    links: [
      { to: "/quiz", label: "Taste quiz" },
      { to: "/profiles", label: "The tastes" },
      { to: "/collections", label: "Collections" },
    ],
  },
  {
    title: "Services",
    links: [
      ...(conciergeOpen ? [{ to: "/concierge", label: "Concierge" }] : []),
      { to: "/contact", label: "Plan my stay" },
      { to: "/contact?topic=property", label: "List your villa" },
    ],
  },
  {
    title: "Company",
    links: [
      { to: "/philosophy", label: "Our philosophy" },
      { to: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      // No legal pages yet: listed, not linked.
      { label: "Privacy" },
      { label: "Terms" },
      { label: "Cookies" },
    ],
  },
];

// On phones each link is a comfortable target (taller, the list tighter so the column keeps its height).
const linkClass = "inline-block w-fit text-small opacity-80 transition-opacity duration-base hover:opacity-100 max-sm:py-1.5";

const Footer = () => (
  <footer className="relative isolate overflow-hidden bg-canvas text-on-image">
    {/* The meadow dissolves into the page colour towards the top, like distance, so the paper's edge
        meets a soft field rather than a hard line. */}
    <img
      data-parallax="0.14"
      style={{
        objectPosition: "50% 0%",
        maskImage: "linear-gradient(to bottom, rgb(0 0 0 / 0.15) 0%, rgb(0 0 0 / 0.55) 22%, rgb(0 0 0 / 0.9) 42%, black 60%)",
        WebkitMaskImage: "linear-gradient(to bottom, rgb(0 0 0 / 0.15) 0%, rgb(0 0 0 / 0.55) 22%, rgb(0 0 0 / 0.9) 42%, black 60%)",
      }}
      src={meadow}
      alt=""
      aria-hidden
      loading="lazy"
      className="absolute inset-0 -z-10 size-full object-cover"
    />
    {/* Keeps white type legible over the pale grass. */}
    <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-deep/20 to-deep/45" />

    {/* Room for the page's torn edge (TornEdge), which hangs over the top of the footer. */}
    <div aria-hidden className="h-28 md:h-40 lg:h-48" />

    <Container>
      <div className="grid gap-12 pb-10 pt-16 md:grid-cols-[1fr_auto] md:gap-16 md:pt-20 lg:pt-24">
        <div>
          <Logo />
          <Text variant="small" tone="inherit" className="mt-4 max-w-xs opacity-90">
            Villas chosen in person for their architecture, their atmosphere and the way they make you feel.
          </Text>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-12 gap-y-10 sm:grid-cols-4 lg:gap-x-16">
          {columns.map((col) => (
            <div key={col.title}>
              <p className="mb-3 text-small font-semibold">{col.title}</p>
              <ul className="flex flex-col gap-2 max-sm:gap-0">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.to ? (
                      <Link to={l.to} className={linkClass}>
                        {l.label}
                      </Link>
                    ) : (
                      <span className="text-small opacity-80">{l.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <Text variant="caption" tone="inherit" className="pb-8 pt-16 text-center opacity-75 md:pt-24 lg:pt-32">
        © 2026 archtaste. All rights reserved.
      </Text>
    </Container>
  </footer>
);

export default Footer;
