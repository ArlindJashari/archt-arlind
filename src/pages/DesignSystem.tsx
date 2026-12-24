import { ArrowRight, Compass, SlidersHorizontal } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import ThemeToggle from "@/components/ThemeToggle";
import { tasteArchetypes } from "@/data/villas";
import { getTasteImage } from "@/lib/taste";
import {
  Body,
  BottomSheet,
  Button,
  Caption,
  Chip,
  ChipRow,
  ChoiceCard,
  Container,
  Display,
  DisplayXL,
  Dots,
  Drawer,
  Eyebrow,
  FeatureSplit,
  FeedItem,
  FeedTabs,
  Field,
  HandNote,
  Headline,
  IconBadge,
  ImageFrame,
  InlineField,
  Label,
  Lightbox,
  ListingCard,
  ListingGrid,
  ListingHeader,
  Logo,
  LogoMark,
  NumberedList,
  PageHeader,
  PhotoBanner,
  PhotoRow,
  PinGrid,
  PinTile,
  Section,
  SectionHeader,
  SelectField,
  RemoveChip,
  SheetChip,
  SheetSection,
  Stat,
  StepBar,
  Stepper,
  Text,
  TextArea,
  TextField,
  TextLink,
  TextSplit,
  Title,
  ToggleChip,
  cn,
} from "@/design-system";

const images = tasteArchetypes.map((a) => ({
  name: a.name,
  descriptor: a.descriptor,
  src: getTasteImage(a.name),
}));

const surfaceColors = [
  { token: "canvas", cls: "bg-canvas", hex: "#FFFEF7 · #000000", use: "Default warm-white page surface (pure black in dark mode)" },
  { token: "canvas-sunk", cls: "bg-canvas-sunk", hex: "#F0EEEB · #1A1A1A", use: "Pale stone bands, sunk heroes, photo frames, hover fills" },
  { token: "deep", cls: "bg-deep", hex: "#000000 · #000000", use: "Inverse dark bands, lightbox, full-bleed contrast" },
  { token: "strip", cls: "bg-strip", hex: "#000000 · #FFFFFF", use: "Top announcement strip in desktop Navbar" },
  { token: "clay", cls: "bg-clay", hex: "#80493D · #80493D", use: "Terracotta editorial FeatureSplit ground (paired with on-image)" },
  { token: "night", cls: "bg-night", hex: "#000000 · #000000", use: "Photo scrims and overlays (black in both themes)" },
  { token: "backdrop", cls: "bg-backdrop", hex: "#A79E93 · #1A1A1A", use: "Taupe backdrop behind framed stages" },
];

const inkColors = [
  { token: "ink", cls: "bg-ink", hex: "#000000 · #FFFEF7", use: "Primary text, solid CTAs, active borders, inverse footer ground" },
  { token: "ink-soft", cls: "bg-ink-soft", hex: "#504C44 · #B8B3A8", use: "Secondary body copy, placeholders, subtitles (WCAG AA 5.6:1)" },
  { token: "ink-subtle", cls: "bg-ink-subtle", hex: "#666158 · #A09B91", use: "Captions, eyebrows, metadata (WCAG AA 4.7:1)" },
  { token: "ink-ghost", cls: "bg-ink-ghost", hex: "#B7B1AB · #6F6A65", use: "Disabled calendar dates, ghost prompt hints" },
  { token: "on-strip", cls: "bg-on-strip", hex: "#FFFFFF · #000000", use: "Text on the top announcement strip" },
  { token: "on-deep", cls: "bg-on-deep", hex: "#FFFFFF · #FFFFFF", use: "Text on deep surfaces" },
  { token: "on-image", cls: "bg-on-image", hex: "#FFFFFF · #FFFFFF", use: "Text over photography and clay" },
  { token: "brand", cls: "bg-brand", hex: "#420002 · #F3C5A1", use: "Oxblood / peach accent reserved for brand moments" },
  { token: "danger", cls: "bg-danger", hex: "#BE342D · #F0786E", use: "Form validation errors only" },
];

const moodColors = [
  { name: "celebrate", label: "Celebrate", css: "rgb(var(--ds-mood-celebrate))", note: "Champagne" },
  { name: "disconnect", label: "Disconnect", css: "rgb(var(--ds-mood-disconnect))", note: "Misty blue" },
  { name: "inspired", label: "Inspired", css: "rgb(var(--ds-mood-inspired))", note: "Lavender" },
  { name: "nature", label: "Nature", css: "rgb(var(--ds-mood-nature))", note: "Sage" },
  { name: "family", label: "Family", css: "rgb(var(--ds-mood-family))", note: "Apricot" },
  { name: "privacy", label: "Privacy", css: "rgb(var(--ds-mood-privacy))", note: "Warm sand" },
];

const squareRadii = [
  { token: "rounded-frame", cls: "rounded-frame", value: "0px", note: "Stages & framed sections" },
  { token: "rounded-tile", cls: "rounded-tile", value: "0px", note: "Listing photos, media tiles, story cards" },
  { token: "rounded-card", cls: "rounded-card", value: "0px", note: "Content cards & accordions" },
  { token: "rounded-control", cls: "rounded-control", value: "0px", note: "Buttons, inputs, SelectField, SheetChip, toasts" },
  { token: "rounded-sheet", cls: "rounded-sheet", value: "0px", note: "Filter & Sort BottomSheet modal" },
  { token: "rounded-chip", cls: "rounded-chip", value: "0px", note: "Chips, tags, inline buttons" },
];

const exceptionRadii = [
  { token: "rounded-pill", cls: "rounded-pill", value: "9999px", note: "Avatars, dots & hero search pill only" },
  { token: "rounded-full", cls: "rounded-full", value: "9999px", note: "Pagination dots & circular icon badges" },
];

const typeScale = [
  { variant: "display-xl", family: "Cardo 400", spec: "clamp(44px → 100px) · 1.1 leading", sample: "Architecture worth travelling for", use: "Large statement heroes, 404" },
  { variant: "display", family: "Cardo 400", spec: "clamp(28px → 56px) · 1.25 leading", sample: "Stay somewhere that feels like you", use: "The title of every inner page, villa names, feature banners (tops out at 56px)" },
  { variant: "headline", family: "Cardo 400", spec: "clamp(24px → 40px) · 1.25 leading", sample: "Closest to your taste", use: "Every section title, and the title of a listing page" },
  { variant: "lead", family: "Cardo 400", spec: "clamp(22px → 28px) · 1.3 leading", sample: "Every villa, chosen in person.", use: "Centered villa statements" },
  { variant: "title", family: "Cardo 400", spec: "20px · 1.3 leading", sample: "Villas with a similar soul", use: "PhotoRow headings, subsections, FeedItem titles" },
  { variant: "body", family: "Hanken Grotesk 400", spec: "16px · 1.55 leading", sample: "A curated portfolio of architectural villas, visited in person and chosen for their design and atmosphere.", use: "Running copy, mobile inputs (16px avoids iOS zoom)", tone: "soft" as const },
  { variant: "nav", family: "Hanken Grotesk 400", spec: "16px · 1.35 leading", sample: "Collections · Our Philosophy · Journal · Plan my stay", use: "Desktop Navbar links" },
  { variant: "small", family: "Hanken Grotesk 400/500/600", spec: "14px · 1.3 leading", sample: "Villa Balbiano · From €9,500 / week", use: "Card names, desktop inputs, buttons, filter chips" },
  { variant: "caption", family: "Hanken Grotesk 400", spec: "12px · 1.45 leading", sample: "Lake Como, Italy · Sleeps 8 · 4 bedrooms", use: "Card metadata, hints, error messages", tone: "subtle" as const },
  { variant: "banner", family: "Hanken Grotesk 300", spec: "12px · 1.4 leading", sample: "Sign up to our newsletter to hear about new villas, travel stories, & private offers", use: "Top announcement strip" },
  { variant: "micro", family: "Hanken Grotesk 600", spec: "11px · 1.2 leading · +0.02em", sample: "STEP 1 · CONCIERGE", use: "Eyebrows (add uppercase + tracking-eyebrow), badges, BottomNav labels" },
] as const;

const pageBlueprints = [
  {
    route: "/",
    name: "Home",
    chrome: "Navbar + Footer + BottomNav",
    structure: "HeroSection (Taste Quiz + live search) → TasteSection (ToggleChip + PinGrid) → AboutSection → ReadySection → FaqSection",
  },
  {
    route: "/collections",
    name: "Collections",
    chrome: "PageLayout (headerRow + chipsRow)",
    structure: "Sticky ChipRow (Filters lead + feeling chips) → FilterSheet (BottomSheet) → ListingGrid + VillaCardListing (FeedItem on phones)",
  },
  {
    route: "/villa/:id",
    name: "Villa Detail",
    chrome: "PageLayout (bare, no BottomNav)",
    structure: "VillaHero → Statement → Feature → PhotoRow (portrait on sunk) → Trio → StayInvite → Kindred PhotoRow → Fixed BookingBar + Lightbox",
  },
  {
    route: "/result",
    name: "Taste Profile Result",
    chrome: "PageLayout",
    structure: "Section(sunk) centered hero → Regional ListingGrid sections → 7-dimension ListingGrid → TasteStoryShare → Section(sunk) 2-col Split CTA",
  },
  {
    route: "/journal",
    name: "Journal",
    chrome: "PageLayout (mobile tabs)",
    structure: "ListingHeader (centered) → Hairline divider → ListingGrid + ListingCard (FeedItem on phones)",
  },
  {
    route: "/contact",
    name: "Plan My Stay / List Villa",
    chrome: "PageLayout",
    structure: "Section → Container(max-w-3xl) → PageHeader → Form (Field + TextField + Soho SelectField + TextArea + Button lg) + Sonner toast",
  },
  {
    route: "/membership · /sign-in",
    name: "Membership & Sign In",
    chrome: "PageLayout",
    structure: "Section → Container(max-w-xl) → PageHeader(center) → Field + TextField + Button lg",
  },
  {
    route: "/philosophy",
    name: "Our Philosophy",
    chrome: "Navbar + BottomNav",
    structure: "Horizontal scroll Stage(canvas) → Editorial panels with monochrome sky, paper texture, HandNote captions & Logo",
  },
  {
    route: "*",
    name: "Not Found (404)",
    chrome: "PageLayout",
    structure: "Section → Container(text-center) → PageHeader(center, xl, eyebrow='404') → Button lg",
  },
];

const Block = ({ id, eyebrow, title, lead, tone = "canvas", children }: { id: string; eyebrow?: string; title: string; lead?: string; tone?: "canvas" | "sunk"; children: ReactNode }) => (
  <Section id={id} tone={tone} className="border-t border-ink/10 py-14 md:py-20">
    <Container>
      <div className="mb-10 max-w-2xl md:mb-12">
        {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
        <Headline>{title}</Headline>
        {lead && <Body className="mt-3">{lead}</Body>}
      </div>
      {children}
    </Container>
  </Section>
);

const Specimen = ({ label, children, tone = "canvas", className }: { label: string; children: ReactNode; tone?: "canvas" | "sunk" | "deep"; className?: string }) => (
  <div className="min-w-0">
    <Caption className="mb-2 font-medium text-ink-soft">{label}</Caption>
    <div
      className={cn(
        "rounded-tile border border-ink/15 p-6",
        tone === "deep" && "border-ink/20 bg-deep text-on-deep",
        tone === "sunk" && "bg-canvas-sunk text-ink",
        tone === "canvas" && "bg-canvas text-ink",
        className
      )}
    >
      {children}
    </div>
  </div>
);

const starterSnippet = `import PageLayout from "@/components/PageLayout";
import { Button, Container, ListingCard, ListingGrid, PageHeader, Section } from "@/design-system";

export default function NewPage() {
  return (
    <PageLayout>
      <Section tone="sunk">
        <Container className="max-w-3xl">
          <PageHeader
            eyebrow="Collection"
            title="Homes shaped by light"
            lead="Every villa visited in person and chosen against our five criteria."
          />
        </Container>
      </Section>

      <Section>
        <Container>
          <ListingGrid>
            <ListingCard image="..." name="Villa Sol" line="From €8,400 / week" meta="Mallorca, Spain" to="/villa/villa-sol" />
          </ListingGrid>
          <Button size="lg" className="mt-10">Plan my stay</Button>
        </Container>
      </Section>
    </PageLayout>
  );
}`;

const DesignSystem = () => {
  const [slide, setSlide] = useState(1);
  const [selectedTaste, setSelectedTaste] = useState("Mediterranean Soul");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetSort, setSheetSort] = useState<"relevance" | "price">("relevance");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [guests, setGuests] = useState(4);
  const [choice, setChoice] = useState(0);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Soho-style sticky reference header */}
      <header className="sticky top-0 z-nav border-b border-ink/10 bg-canvas/95 backdrop-blur">
        <Container className="flex h-14 items-center justify-between gap-6 lg:h-[68px]">
          <Link to="/" className="flex min-h-11 shrink-0 items-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
            <Logo />
            <span className="hidden whitespace-nowrap border-l border-ink/15 pl-3 text-caption text-ink-soft lg:inline">Design System</span>
          </Link>
          <nav aria-label="Design system sections" className="hidden items-center gap-6 lg:flex">
            {[
              { id: "foundations", label: "Foundations" },
              { id: "typography", label: "Typography" },
              { id: "components", label: "Components" },
              { id: "patterns", label: "Patterns" },
              { id: "pages", label: "Pages" },
              { id: "rules", label: "Rules" },
            ].map((s) => (
              <a key={s.id} href={`#${s.id}`} className="whitespace-nowrap text-nav underline-offset-4 hover:underline">
                {s.label}
              </a>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <Link to="/" className="hidden whitespace-nowrap text-small underline-offset-4 hover:underline sm:inline-block">
              Back to site
            </Link>
            <ThemeToggle />
          </div>
        </Container>
      </header>

      {/* Hero: Sunk stone opening matching /result */}
      <Section tone="sunk" flush className="py-16 md:py-24">
        <Container>
          <Eyebrow className="mb-4">Archtaste Design System · v2 (Soho Editorial)</Eyebrow>
          <DisplayXL className="max-w-[16ch]">Warm stone, pure ink, square lines.</DisplayXL>
          <Body className="mt-6 max-w-2xl">
            The complete visual language powering every live page on archtaste. Built on warm white (#FFFEF7), pale stone (#F0EEEB),
            pure black ink, Cardo serif headings, Hanken Grotesk UI typography, and crisp 0px square geometry so photography leads every page.
            All new pages and features must be composed from these tokens and components.
          </Body>
          <div className="mt-10 grid grid-cols-2 gap-6 border-t border-ink/15 pt-8 sm:grid-cols-4">
            <Stat label="Primary surface" value="#FFFEF7 / #000" />
            <Stat label="Typography" value="Cardo + Hanken" />
            <Stat label="Core radius" value="0px square" />
            <Stat label="Live routes" value="9 pages" />
          </div>
        </Container>
      </Section>

      {/* 1. FOUNDATIONS */}
      <Block
        id="foundations"
        eyebrow="01 · Foundations"
        title="Tokens & visual grammar"
        lead="Defined once in src/design-system/tokens.css and mapped to Tailwind in tailwind-preset.ts. Switch light/dark mode in the header to inspect both themes live."
      >
        <div className="space-y-14">
          {/* Surfaces */}
          <div>
            <Title className="mb-4">Surfaces</Title>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {surfaceColors.map((c) => (
                <div key={c.token}>
                  <div className={cn("h-20 rounded-tile border border-ink/15", c.cls)} />
                  <p className="mt-2.5 text-small font-medium">{c.token}</p>
                  <p className="text-micro font-normal text-ink-subtle">{c.hex}</p>
                  <Caption className="mt-1">{c.use}</Caption>
                </div>
              ))}
            </div>
          </div>

          {/* Ink & Feedback */}
          <div>
            <Title className="mb-4">Ink, contrast &amp; accents</Title>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {inkColors.map((c) => (
                <div key={c.token}>
                  <div className={cn("h-16 rounded-tile border border-ink/15", c.cls)} />
                  <p className="mt-2.5 text-small font-medium">{c.token}</p>
                  <p className="text-micro font-normal text-ink-subtle">{c.hex}</p>
                  <Caption className="mt-1">{c.use}</Caption>
                </div>
              ))}
            </div>
          </div>

          {/* Mood washes */}
          <div>
            <Title className="mb-2">Mood washes</Title>
            <Caption className="mb-4">Soft pastel surface washes (--ds-mood-*) used strictly as background washes, never for text or buttons.</Caption>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
              {moodColors.map((m) => (
                <div key={m.name}>
                  <div className="h-14 border border-ink/10" style={{ backgroundColor: m.css }} />
                  <p className="mt-2 text-small font-medium">{m.label}</p>
                  <Caption>{m.note}</Caption>
                </div>
              ))}
            </div>
          </div>

          {/* Shape & Radius */}
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <Title className="mb-2">Core geometry · 0px square</Title>
              <Caption className="mb-4">Every frame, photograph, card, button, input, select menu and chip is square-cornered.</Caption>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {squareRadii.map((r) => (
                  <div key={r.token}>
                    <div className={cn("h-16 border border-ink/25 bg-canvas-sunk", r.cls)} />
                    <p className="mt-2 text-caption font-medium">{r.token}</p>
                    <Caption>{r.value}</Caption>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <Title className="mb-2">Scoped rounding exceptions</Title>
              <Caption className="mb-4">Only avatars, pagination dots, and the frozen hero search pill use full rounding.</Caption>
              <div className="grid grid-cols-2 gap-3">
                {exceptionRadii.map((r) => (
                  <div key={r.token}>
                    <div className={cn("h-16 border border-ink/25 bg-canvas-sunk", r.cls)} />
                    <p className="mt-2 text-caption font-medium">{r.token}</p>
                    <Caption>{r.value} · {r.note}</Caption>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Layout, Elevation & Motion */}
          <div className="grid gap-8 border-t border-ink/10 pt-10 md:grid-cols-3">
            <div>
              <Title className="mb-3">Layout &amp; Chrome</Title>
              <ul className="space-y-2 text-small text-ink-soft">
                <li><b className="font-medium text-ink">px-gutter</b> 24px desktop · 16px phone</li>
                <li><b className="font-medium text-ink">py-section</b> 80px desktop · 64px tablet · 40px phone</li>
                <li><b className="font-medium text-ink">gap-block</b> 64px desktop · 48px tablet · 40px phone</li>
                <li><b className="font-medium text-ink">mb-stack</b> 40px desktop · 32px tablet · 24px phone</li>
                <li><b className="font-medium text-ink">--ds-strip-h</b> 40px lg+ · 0px compact</li>
                <li><b className="font-medium text-ink">--ds-nav-h</b> 108px lg+ · 52px compact</li>
                <li><b className="font-medium text-ink">ListingGrid</b> 4 col lg · 3 md · 2 phone · 12px gap</li>
              </ul>
            </div>
            <div>
              <Title className="mb-3">Motion</Title>
              <ul className="space-y-2 text-small text-ink-soft">
                <li><b className="font-medium text-ink">duration-fast</b> 150ms · hover &amp; highlights</li>
                <li><b className="font-medium text-ink">duration-base</b> 300ms · borders &amp; controls</li>
                <li><b className="font-medium text-ink">duration-slow</b> 500ms · image zoom &amp; rise</li>
                <li><b className="font-medium text-ink">ease-ds-out</b> cubic-bezier(0.22, 1, 0.36, 1)</li>
                <li><b className="font-medium text-ink">ScrollMotion</b> Lenis wheel + .ds-reveal</li>
              </ul>
            </div>
            <div>
              <Title className="mb-3">Elevation &amp; Layers</Title>
              <ul className="space-y-2 text-small text-ink-soft">
                <li><b className="font-medium text-ink">shadow-float</b> Only shadow: open SelectField, toasts, story card</li>
                <li><b className="font-medium text-ink">z-nav</b> 50 · Fixed Navbar, BookingBar, BottomNav</li>
                <li><b className="font-medium text-ink">z-overlay</b> 60 · SelectField menu, BottomSheet, Drawer, Lightbox</li>
                <li><b className="font-medium text-ink">z-toast</b> 100 · Sonner feedback notifications</li>
              </ul>
            </div>
          </div>
        </div>
      </Block>

      {/* 2. TYPOGRAPHY */}
      <Block
        id="typography"
        eyebrow="02 · Typography"
        title="Typefaces & scale"
        lead="All copy flows through <Text /> and its presets. Cardo carries every editorial heading at regular weight (400) untracked; Hanken Grotesk carries navigation, body, controls and metadata."
        tone="sunk"
      >
        <div className="mb-10 grid gap-6 md:grid-cols-3">
          <div className="border border-ink/15 bg-canvas p-6">
            <Eyebrow className="mb-3">Editorial Serif</Eyebrow>
            <p className="font-serif text-headline">Cardo</p>
            <Caption className="mt-2">Weight 400 only, normal tracking. Built into display-xl, display, headline, lead, menu and title.</Caption>
          </div>
          <div className="border border-ink/15 bg-canvas p-6">
            <Eyebrow className="mb-3">Interface Sans</Eyebrow>
            <p className="font-sans text-headline">Hanken Grotesk</p>
            <Caption className="mt-2">Weights 400 and 500 only. Used for body, nav, small, caption, banner, micro, buttons, inputs and metadata.</Caption>
          </div>
          <div className="border border-ink/15 bg-canvas p-6">
            <Eyebrow className="mb-3">Editorial Note</Eyebrow>
            <p className="font-hand text-headline text-ink-soft">Caveat</p>
            <Caption className="mt-2">Strictly reserved for HandNote margin annotations on the /philosophy board.</Caption>
          </div>
        </div>

        <div className="divide-y divide-ink/10 border-y border-ink/10 bg-canvas px-6">
          {typeScale.map((t) => (
            <div key={t.variant} className="grid gap-3 py-5 md:grid-cols-[16rem_1fr] md:items-baseline md:gap-8">
              <div>
                <p className="text-small font-medium">text-{t.variant}</p>
                <p className="text-caption text-ink-soft">{t.family} · {t.spec}</p>
                <Caption className="mt-1">{t.use}</Caption>
              </div>
              {t.variant === "nav" || t.variant === "banner" ? (
                <p className={cn(t.variant === "nav" ? "text-nav" : "text-banner font-normal")}>{t.sample}</p>
              ) : (
                <Text variant={t.variant} tone={"tone" in t ? t.tone : undefined} as="p" balance={t.variant === "display-xl"}>
                  {t.sample}
                </Text>
              )}
            </div>
          ))}
        </div>
      </Block>

      {/* 3. COMPONENTS */}
      <Block
        id="components"
        eyebrow="03 · Components"
        title="Core interface primitives"
        lead="Every interactive control owns its Soho variants. Never drop in an unstyled native <select>, raw <button>, or default shadcn widget."
      >
        <div className="grid gap-8 md:grid-cols-2">
          <Specimen label="Button · variants (solid, outline, ghost)">
            <div className="flex flex-wrap items-center gap-3">
              <Button>Send inquiry</Button>
              <Button variant="outline">Explore all houses</Button>
              <Button variant="ghost">Clear all</Button>
              <Button disabled>Disabled</Button>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-6 border-t border-ink/10 pt-4">
              <TextLink to="/collections">TextLink · Explore collections</TextLink>
              <TextLink to="/contact">
                Plan my stay
                <ArrowRight className="ml-1.5 size-4" strokeWidth={1.5} />
              </TextLink>
            </div>
          </Specimen>

          <Specimen label="Button · inverse on deep surface" tone="deep">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="inverse">Plan my stay</Button>
              <Button variant="inverse" size="lg">
                Discover your taste
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </Specimen>

          <Specimen label="Button · sizes (sm 32px, md 40px, lg 48px, icon)">
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
              <Button size="icon-sm" variant="outline" aria-label="Small icon">→</Button>
              <Button size="icon" variant="outline" aria-label="Medium icon">→</Button>
              <Button size="icon-lg" variant="outline" aria-label="Large icon">→</Button>
            </div>
          </Specimen>

          <Specimen label="Logo · LogoMark (normal weight wordmark, uniform hairline mark)">
            <div className="flex flex-wrap items-center gap-8">
              <Logo />
              <LogoMark className="h-6" />
              <LogoMark className="h-9" />
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-ink/10 pt-4">
              <Dots tone="ink" count={5} active={slide} onSelect={setSlide} />
              <Eyebrow>Eyebrow overline</Eyebrow>
            </div>
          </Specimen>

          <Specimen label="Forms · Field, TextField, SelectField (Soho Radix dropdown), TextArea">
            <div className="space-y-5">
              <Field label="Name" hint="As it appears on your booking.">
                {(p) => <TextField placeholder="Your name" {...p} />}
              </Field>
              <Field label="Taste preference" hint="Custom Soho dropdown, no native OS menu.">
                {(p) => (
                  <SelectField
                    value={selectedTaste}
                    onValueChange={setSelectedTaste}
                    placeholder="Select a taste archetype"
                    clearLabel={selectedTaste ? "No specific preference" : undefined}
                    options={tasteArchetypes.map((a) => ({
                      value: a.name,
                      label: a.name,
                      description: a.descriptor,
                    }))}
                    {...p}
                  />
                )}
              </Field>
              <Field label="Email" error="Enter a valid email address.">
                {(p) => <TextField type="email" defaultValue="hello@" {...p} />}
              </Field>
              <Field label="Tell us about your ideal stay">
                {(p) => <TextArea rows={3} placeholder="Architecture, privacy, dates, celebrations..." className="resize-none" {...p} />}
              </Field>
            </div>
          </Specimen>

          <Specimen label="InlineField, Stepper & Sonner Toast" className="flex flex-col justify-between gap-6">
            <div>
              <InlineField id="ds-subscribe" label="Email address" buttonLabel="Subscribe" placeholder="Your email, for villas & news" type="email" />
              <Caption className="mt-2">News and new villas, no spam. Unsubscribe anytime.</Caption>
            </div>
            <div className="space-y-4 border-t border-ink/10 pt-5">
              <Stepper label="Guests" hint="Up to 12 guests" value={guests} min={1} max={12} onChange={setGuests} />
            </div>
            <div className="flex flex-wrap items-center gap-3 border-t border-ink/10 pt-5">
              <Button variant="outline" size="sm" onClick={() => toast.success("Thank you. Our team will be in touch within 24 hours.")}>
                Preview Soho toast
              </Button>
              <Caption>Uses square rounded-control + border-ink/20 + shadow-float.</Caption>
            </div>
          </Specimen>

          <Specimen label="ToggleChip (md & lg) + Chip (soft, solid, outline)">
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                <ToggleChip size="lg" pressed={slide === 1} onClick={() => setSlide(1)}>All</ToggleChip>
                <ToggleChip size="lg" pressed={slide === 2} onClick={() => setSlide(2)}>Disconnect</ToggleChip>
                <ToggleChip size="lg" pressed={slide === 3} onClick={() => setSlide(3)}>Celebrate</ToggleChip>
                <ToggleChip size="md" pressed={false}>Compact</ToggleChip>
                <ToggleChip size="md" disabled>Unavailable</ToggleChip>
              </div>
              <div className="flex flex-wrap items-center gap-2 border-t border-ink/10 pt-4">
                <Chip variant="soft">Minimal Zen</Chip>
                <Chip variant="solid">Featured</Chip>
                <Chip variant="outline">8 villas</Chip>
                <Chip variant="soft" size="sm">Small</Chip>
                <RemoveChip label="4+ bedrooms" onRemove={() => {}} />
              </div>
            </div>
          </Specimen>

          <Specimen label="Overlays · BottomSheet, Drawer & Lightbox">
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" onClick={() => setSheetOpen(true)}>
                <SlidersHorizontal className="size-4" strokeWidth={1.5} />
                Open Filter BottomSheet
              </Button>
              <Button variant="outline" onClick={() => setDrawerOpen(true)}>
                Open Side Drawer
              </Button>
              <Button variant="outline" onClick={() => setLightbox(0)}>
                Open Photo Lightbox
              </Button>
            </div>
            <Caption className="mt-4">All overlays lock scroll, trap Escape, and sit on z-overlay (60).</Caption>

            {sheetOpen && (
              <BottomSheet
                title="Filter & Sort"
                onClose={() => setSheetOpen(false)}
                onClear={() => setSheetSort("relevance")}
                canClear={sheetSort !== "relevance"}
                footer={
                  <Button size="lg" className="w-full" onClick={() => setSheetOpen(false)}>
                    Apply
                  </Button>
                }
              >
                <SheetSection title="Sort by" columns={2}>
                  <SheetChip pressed={sheetSort === "relevance"} onClick={() => setSheetSort("relevance")}>Relevance</SheetChip>
                  <SheetChip pressed={sheetSort === "price"} onClick={() => setSheetSort("price")}>Most accessible</SheetChip>
                </SheetSection>
              </BottomSheet>
            )}
            <Drawer
              open={drawerOpen}
              onClose={() => setDrawerOpen(false)}
              title="Filters"
              footer={
                <>
                  <Button variant="ghost" onClick={() => setDrawerOpen(false)}>Clear all</Button>
                  <Button onClick={() => setDrawerOpen(false)}>Show 12 villas</Button>
                </>
              }
            >
              <Body>Body content scrolls independently while the footer stays pinned.</Body>
            </Drawer>
            <Lightbox photos={images.slice(0, 4).map((img) => ({ src: img.src, caption: img.name }))} index={lightbox} onIndex={setLightbox} label="Design System" />
          </Specimen>

          <Specimen label="Quiz & Editorial Utilities · StepBar, ChoiceCard, NumberedList">
            <div className="space-y-4">
              <StepBar total={7} current={3} />
              <div className="grid grid-cols-2 gap-2">
                <ChoiceCard selected={choice === 0} onClick={() => setChoice(0)}>Raw stone &amp; linen</ChoiceCard>
                <ChoiceCard selected={choice === 1} onClick={() => setChoice(1)}>Sculptural concrete</ChoiceCard>
              </div>
              <NumberedList
                className="pt-2"
                items={[
                  { title: "Architectural Integrity", description: "Selected for lasting design merit." },
                  { title: "Atmosphere", description: "Quiet spaces shaped by light and landscape." },
                ]}
              />
            </div>
          </Specimen>

          <Specimen label="ImageFrame, IconBadge & HandNote">
            <div className="flex flex-wrap items-center gap-6">
              <ImageFrame className="aspect-[3/4] w-28">
                <img src={images[1].src} alt="" className="size-full object-cover" />
              </ImageFrame>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <IconBadge shape="square" size="md" tone="outline">
                    <Compass className="size-4" strokeWidth={1.5} />
                  </IconBadge>
                  <Caption>IconBadge · square / outline</Caption>
                </div>
                <HandNote arrow="down-right">{"HandNote: only for\nthe philosophy board"}</HandNote>
              </div>
            </div>
          </Specimen>
        </div>
      </Block>

      {/* 4. PATTERNS & LAYOUTS */}
      <Block
        id="patterns"
        eyebrow="04 · Patterns"
        title="Page & editorial patterns"
        lead="Composed blocks extracted directly from our live pages (Collections, Journal, Villa Detail, Result, Home). Compose new pages from these rather than inventing one-off layouts."
        tone="sunk"
      >
        <div className="space-y-12">
          {/* Headers */}
          <Specimen label="PageHeader (inner pages) & ListingHeader (centered catalog opening)">
            <div className="grid gap-10 lg:grid-cols-2">
              <PageHeader
                eyebrow="Contact"
                title="Plan my stay"
                lead="Tell us about your ideal stay and we'll reply with a tailored recommendation within 24 hours."
                className="mb-0 md:mb-0"
              />
              <div className="border-t border-ink/10 pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
                <ListingHeader
                  title="Inspiration for the architecturally minded traveller"
                  lead="Stories about space, light, material, and the art of living well."
                />
              </div>
            </div>
          </Specimen>

          {/* ChipRow & FeedTabs */}
          <Specimen label="ChipRow (Collections sticky category bar) & FeedTabs (mobile tabs)" className="space-y-6 p-0 overflow-hidden">
            <div className="border-b border-ink/10">
              <ChipRow
                docked
                label="Example feelings"
                lead={
                  <button type="button" onClick={() => setSheetOpen(true)} className="inline-flex h-10 shrink-0 items-center gap-2 border border-ink/15 px-6 text-small transition-colors duration-fast hover:border-ink/40">
                    <SlidersHorizontal className="size-4" strokeWidth={1.5} />
                    Filters
                  </button>
                }
                chips={[
                  { label: "All", to: "/design-system#patterns", active: true },
                  { label: "Disconnect", to: "/collections?feeling=disconnect" },
                  { label: "Inspired", to: "/collections?feeling=inspired" },
                  { label: "Celebrate", to: "/collections?feeling=celebrate" },
                  { label: "Nature", to: "/collections?feeling=nature" },
                ]}
              />
            </div>
            <div className="px-6 pb-4">
              <FeedTabs
                label="Mobile tabs specimen"
                tabs={[
                  { label: "All", to: "/design-system#patterns", active: true },
                  { label: "Disconnect", to: "/collections?feeling=disconnect" },
                  { label: "Journal", to: "/journal" },
                ]}
              />
            </div>
          </Specimen>

          {/* ListingGrid + ListingCard */}
          <Specimen label="ListingGrid + ListingCard · 4-col desktop / 3-col tablet / 2-col mobile, 1:1 square tiles, 12px gap (Collections, Journal, Result)">
            <ListingGrid>
              {images.slice(0, 4).map((img, i) => (
                <ListingCard
                  key={img.name}
                  image={img.src}
                  name={img.name}
                  line={`From €${(7500 + i * 1800).toLocaleString()} / week`}
                  meta={`Mediterranean · Sleeps ${6 + i * 2} · ${3 + i} bedrooms`}
                  badge={i === 0 ? "Featured" : undefined}
                  to="/collections"
                />
              ))}
            </ListingGrid>
          </Specimen>

          {/* PhotoRow */}
          <Specimen label="PhotoRow · sideways portrait cards (330×403) on sunk band with title arrows (Villa Detail)" className="p-0 overflow-hidden">
            <PhotoRow
              title="Villas with a similar soul"
              aside={
                <Link to="/collections" className="mr-4 text-small underline-offset-4 hover:underline">
                  Explore all
                </Link>
              }
              items={images.slice(0, 5).map((img, i) => ({
                id: img.name,
                image: img.src,
                name: img.name,
                meta: `Italy · Sleeps ${6 + i * 2}`,
                to: "/collections",
              }))}
            />
          </Specimen>

          {/* Mobile FeedItem + PinGrid */}
          <div className="grid gap-8 lg:grid-cols-[22rem_1fr]">
            <Specimen label="FeedItem · phone list row (below sm via usePhone())">
              <div className="overflow-hidden px-gutter">
                <FeedItem
                  image={images[0].src}
                  title="Villa Balbiano"
                  subtitle="Lake Como, Italy"
                  meta="From €13,375 / week"
                  to="/collections"
                />
              </div>
            </Specimen>
            <Specimen label="PinGrid + PinTile · Home TasteSection masonry (hover for caption)">
              <PinGrid>
                {images.slice(0, 4).map((img, i) => (
                  <PinTile
                    key={img.name}
                    src={img.src}
                    title={img.name}
                    meta="Curated taste"
                    facts={["Sleeps up to 10", "4–6 bedrooms"]}
                    price="From €9,500 / week"
                    tag="3 villas"
                    to="/collections"
                    ratio={[0.75, 1.05, 0.85, 0.72][i]}
                  />
                ))}
              </PinGrid>
            </Specimen>
          </div>

          {/* Editorial Blocks */}
          <Specimen label="Editorial Blocks · PhotoBanner, FeatureSplit (bg-clay), TextSplit & SectionHeader" className="space-y-8 p-0 overflow-hidden">
            <PhotoBanner media={<img src={images[1].src} alt="" className="size-full object-cover" />} className="h-80">
              <Eyebrow tone="inherit" className="mb-3">Editorial</Eyebrow>
              <Display as="h3" tone="image" balance>
                Places with a clear architectural point of view
              </Display>
              <TextLink to="/collections" className="mt-4 text-on-image">
                Explore the collection
              </TextLink>
            </PhotoBanner>

            <FeatureSplit
              title="Chosen in person"
              inset={<img src={images[3].src} alt="" className="size-full object-cover" />}
              media={<img src={images[4].src} alt="" className="size-full object-cover" />}
            >
              <Text variant="body" tone="inherit">
                Terracotta clay ground paired with crisp white copy and photography. Used for signature editorial moments.
              </Text>
              <TextLink to="/philosophy" className="text-on-image">
                Read our philosophy
              </TextLink>
            </FeatureSplit>

            <TextSplit
              title="Stay somewhere that feels like you"
              media={<img src={images[2].src} alt="" className="size-full object-cover" />}
            >
              <Body>
                Words on the left, a square photograph on the right. Pair with a primary Button or quiet TextLink.
              </Body>
              <Button asChild size="lg" className="mt-3">
                <Link to="/contact">Plan my stay</Link>
              </Button>
            </TextSplit>
          </Specimen>

          {/* Section Tones */}
          <Specimen label="Section tones · Pages are vertical stacks of Section(canvas | sunk | deep) + clay editorial bands">
            <div className="grid overflow-hidden border border-ink/15 sm:grid-cols-2 lg:grid-cols-4">
              <div className="bg-canvas p-8 text-ink">
                <Label>canvas</Label>
                <Body className="mt-2">Default warm white (#FFFEF7).</Body>
              </div>
              <div className="bg-canvas-sunk p-8 text-ink">
                <Label>sunk</Label>
                <Body className="mt-2">Pale stone (#F0EEEB) for contrast bands &amp; heroes.</Body>
              </div>
              <div className="bg-deep p-8 text-on-deep">
                <Label tone="inverse">deep</Label>
                <Text className="mt-2" tone="inverse" variant="small">Pure black inverse bands &amp; lightbox.</Text>
              </div>
              <div className="bg-clay p-8 text-on-image">
                <Label tone="image">clay</Label>
                <Text className="mt-2" tone="image" variant="small">Terracotta (#80493D) feature splits.</Text>
              </div>
            </div>
            <div className="mt-6">
              <SectionHeader
                title="How every section opens"
                lead="SectionHeader gives consistent title, lead and quiet link rhythm."
                action={{ label: "See all villas →", to: "/collections" }}
                className="mb-0 md:mb-0"
              />
            </div>
          </Specimen>
        </div>
      </Block>

      {/* 5. PAGE BLUEPRINTS */}
      <Block
        id="pages"
        eyebrow="05 · Page Blueprints"
        title="How our live pages are built"
        lead="Every route in the app follows one of these compositions. When designing a new page from scratch, start from PageLayout + Section + Container and reuse these exact building blocks."
      >
        <div className="overflow-x-auto border border-ink/15">
          <table className="w-full border-collapse text-left text-small">
            <thead>
              <tr className="border-b border-ink/15 bg-canvas-sunk text-caption uppercase tracking-eyebrow text-ink-soft">
                <th className="px-4 py-3 font-medium">Route</th>
                <th className="px-4 py-3 font-medium">Page</th>
                <th className="px-4 py-3 font-medium">Chrome</th>
                <th className="px-4 py-3 font-medium">Design-system composition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {pageBlueprints.map((p) => (
                <tr key={p.route} className="align-top">
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-caption text-ink">
                    {p.route.startsWith("/") && !p.route.includes(":") && !p.route.includes("·") ? (
                      <Link to={p.route} className="underline-offset-4 hover:underline">
                        {p.route}
                      </Link>
                    ) : (
                      p.route
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-medium">{p.name}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-ink-soft">{p.chrome}</td>
                  <td className="px-4 py-3.5 text-ink-soft">{p.structure}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-10 border border-ink/15 bg-canvas-sunk p-6">
          <Eyebrow className="mb-3">New Page Starter Template</Eyebrow>
          <pre className="overflow-x-auto font-mono text-caption leading-relaxed text-ink">
            <code>{starterSnippet}</code>
          </pre>
        </div>
      </Block>

      {/* 6. RULES */}
      <Block
        id="rules"
        eyebrow="06 · Rules"
        title="Standards for every new page"
        lead="Follow these rules whenever designing or coding new pages so everything stays unmistakably Archtaste."
        tone="sunk"
      >
        <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">
          {[
            [
              "1. Tokens only, zero raw values",
              "Never write hex codes, arbitrary font sizes (text-[13px]), ad-hoc borders, or custom shadows. Always use semantic tokens (bg-canvas, bg-canvas-sunk, text-ink, border-ink/15, shadow-float).",
            ],
            [
              "2. Cardo for headings, Hanken Grotesk for UI",
              "Set all copy via <Text /> or its presets. Headings use Cardo at weight 400 with normal tracking; body, nav, labels and buttons use Hanken Grotesk.",
            ],
            [
              "3. 0px square geometry everywhere",
              "Frames, photos, cards, buttons, inputs, select dropdowns, Filter & Sort sheets and chips are strictly square (0px). Only avatars, pagination dots and the hero search pill use full rounding.",
            ],
            [
              "4. Custom Soho controls, never OS-native chrome",
              "Always use SelectField (Radix Soho dropdown), TextField, TextArea, Field and Button from @/design-system. Never render raw <select> menus or unstyled shadcn defaults.",
            ],
            [
              "5. Warm monochrome UI, photography supplies colour",
              "Warm white (#FFFEF7), pale stone (#F0EEEB) and black ink carry the interface; clay (#80493D) is for FeatureSplit bands, danger red is for errors only.",
            ],
            [
              "6. Responsive grids that adapt to phones",
              "Wrap inner pages in PageLayout. Use ListingGrid + ListingCard on tablet/desktop (4/3/2 square columns, 12px gap) and switch to FeedItem below sm via usePhone().",
            ],
            [
              "7. Calm motion & flat surfaces",
              "Transitions run 150–500ms with ease-ds-out. Keep surfaces flat; reserve shadow-float exclusively for floating dropdowns, toasts and story previews.",
            ],
            [
              "8. Extend the system, never fork locally",
              "If a new page needs a token or component variant, add it to src/design-system/, export it from index.ts, document it in README.md and add a specimen here.",
            ],
          ].map(([t, d]) => (
            <div key={t} className="border-t border-ink/15 pt-5">
              <Title>{t}</Title>
              <Body className="mt-2">{d}</Body>
            </div>
          ))}
        </div>
      </Block>
    </div>
  );
};

export default DesignSystem;
