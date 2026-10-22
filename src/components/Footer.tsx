import { Link } from "react-router-dom";
import { Container, Logo, Section, Text } from "@/design-system";

const columns = [
  {
    title: "Discover",
    links: [
      { to: "/explore", label: "Explore by Taste" },
      { to: "/quiz", label: "Taste Quiz" },
      { to: "/profiles", label: "The Nine Tastes" },
      { to: "/collections", label: "Collections" },
      { to: "/journal", label: "Journal" },
    ],
  },
  {
    title: "Services",
    links: [
      { to: "/concierge", label: "Concierge" },
      { to: "/about", label: "Our Curation Method" },
      { to: "/contact", label: "Plan My Stay" },
    ],
  },
];

const linkClass = "w-fit text-small opacity-70 transition-opacity duration-base hover:opacity-100";

const Footer = () => (
  <Section as="footer" tone="deep" className="py-16 md:py-24">
    <Container>
      <div className="grid grid-cols-1 gap-12 md:grid-cols-4 md:gap-8">
        <div>
          <Logo />
          <Text variant="small" tone="inverse" className="mt-4 max-w-xs opacity-70">
            A curated collection of 40 exclusive villas, selected for their architecture, atmosphere, and unforgettable experiences.
          </Text>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <Text variant="micro" tone="inverse" className="mb-4 uppercase opacity-50">
              {col.title}
            </Text>
            <div className="flex flex-col gap-3">
              {col.links.map((l) => (
                <Link key={l.to} to={l.to} className={linkClass}>
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        ))}

        <div>
          <Text variant="micro" tone="inverse" className="mb-4 uppercase opacity-50">
            Connect
          </Text>
          <div className="flex flex-col gap-3 text-small opacity-70">
            <span>hello@archtaste.com</span>
            <span>+33 1 42 86 00 00</span>
            <span>Instagram</span>
          </div>
        </div>
      </div>

      <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-on-deep/10 pt-8 md:flex-row">
        <Text variant="caption" tone="inverse" className="opacity-40">
          © 2026 archtaste. All rights reserved.
        </Text>
        <div className="flex gap-6 text-caption opacity-40">
          <span>Privacy</span>
          <span>Terms</span>
        </div>
      </div>
    </Container>
  </Section>
);

export default Footer;
