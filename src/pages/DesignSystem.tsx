import { Compass } from "lucide-react";
import { useState, type ReactNode } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { tasteArchetypes } from "@/data/villas";
import { getTasteImage } from "@/lib/taste";
import {
  ImageFrame, Eyebrow, HandNote, Body, Button, Caption, Chip, Container, Display, DisplayInput, DisplayXL, Dots, FeatureCard, Field, Headline, IconBadge, InlineField, Label, LinkCard, LinkList,
  Logo, MediaTile, PinGrid, PinTile, MenuButton, MenuOverlay, NumberedList, PageHeader, Section, SectionHeader, SplitHero, Stat, StepBar, Stepper, Drawer, BottomSheet, SheetSection, SheetChip, Lightbox, Text, TextArea, TextField, Title, ToggleChip, ChoiceCard, SelectField, FeedItem, FeedTabs, cn,
} from "@/design-system";

const images = tasteArchetypes.map((a) => ({ name: a.name, src: getTasteImage(a.name) }));

const colors = [
  { token: "backdrop", cls: "bg-backdrop", use: "Taupe behind framed stages" },
  { token: "canvas", cls: "bg-canvas", use: "Default page surface" },
  { token: "canvas-sunk", cls: "bg-canvas-sunk", use: "Image placeholders, soft fills" },
  { token: "deep", cls: "bg-deep", use: "Inverse surface: menu, dark sections" },
  { token: "ink", cls: "bg-ink", use: "Primary text, solid buttons" },
  { token: "ink-soft", cls: "bg-ink-soft", use: "Secondary copy, placeholders" },
  { token: "ink-subtle", cls: "bg-ink-subtle", use: "Captions, meta" },
  { token: "ink-ghost", cls: "bg-ink-ghost", use: "Display prompt text" },
  { token: "on-deep", cls: "bg-on-deep", use: "Text on the deep surface" },
  { token: "on-image", cls: "bg-on-image", use: "Text on photography" },
  { token: "danger", cls: "bg-danger", use: "Errors only" },
];

const radii = [
  { token: "rounded-frame", note: "Framed stage corners" },
  { token: "rounded-tile", note: "Images, media tiles" },
  { token: "rounded-card", note: "Floating and content cards" },
  { token: "rounded-control", note: "Buttons, inputs, menu pill" },
  { token: "rounded-chip", note: "Chips, small thumbnails" },
  { token: "rounded-full", note: "Pills, dots, icon buttons" },
];

const radiusClass: Record<string, string> = {
  "rounded-frame": "rounded-frame",
  "rounded-tile": "rounded-tile",
  "rounded-card": "rounded-card",
  "rounded-control": "rounded-control",
  "rounded-chip": "rounded-chip",
  "rounded-full": "rounded-full",
};

const typeScale = [
  { variant: "display-xl", sample: "Discover the beauty of the world", note: "Split-hero headline. Medium, -0.045em, 0.95 leading." },
  { variant: "display", sample: "Today my soul is longing to", note: "Prompt / hero line. Light, ghost tone, -0.035em.", tone: "ghost" },
  { variant: "headline", sample: "Villas shaped by their landscape", note: "Section titles. Medium, -0.035em." },
  { variant: "menu", sample: "Saved (4)", note: "Menu items. Semibold, -0.035em." },
  { variant: "title", sample: "Hidden Gems", note: "Card and block titles. Semibold." },
  { variant: "body", sample: "A curated collection of exclusive villas, selected for their design and atmosphere.", note: "Running copy.", tone: "soft" },
  { variant: "small", sample: "Explore by taste", note: "Links, controls, labels. 14px." },
  { variant: "caption", sample: "2 villas · From €4,200 / week", note: "Meta and captions. 12px.", tone: "subtle" },
  { variant: "micro", sample: "STEP 1 · CONCIERGE", note: "Overlines and chip text. 11px semibold, +0.02em. Add uppercase yourself." },
] as const;

const Block = ({ id, title, lead, children }: { id: string; title: string; lead?: string; children: ReactNode }) => (
  <Section id={id} className="border-t border-ink/10 py-14 md:py-20">
    <Container>
      <div className="mb-10 max-w-2xl">
        <Headline>{title}</Headline>
        {lead && <Body className="mt-3">{lead}</Body>}
      </div>
      {children}
    </Container>
  </Section>
);

const Specimen = ({ label, children, tone = "canvas", className }: { label: string; children: ReactNode; tone?: "canvas" | "deep"; className?: string }) => (
  <div className="min-w-0">
    <Caption className="mb-2 font-semibold">{label}</Caption>
    <div className={cn("rounded-tile border border-ink/10 p-6", tone === "deep" ? "bg-deep text-on-deep" : "bg-canvas", className)}>{children}</div>
  </div>
);

const navItems = [
  { key: "trips", label: "My trips", to: "/design-system" },
  { key: "saved", label: "Saved", to: "/design-system", count: 4 },
  { key: "booking", label: "Booking", to: "/design-system" },
  { key: "popular", label: "Popular", to: "/design-system" },
  { key: "news", label: "News", to: "/design-system" },
  { key: "contact", label: "Contact", to: "/design-system" },
  { key: "account", label: "Account", to: "/design-system" },
];

const DesignSystem = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [slide, setSlide] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [prompt, setPrompt] = useState("");
  const [lastSubmit, setLastSubmit] = useState("");

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="sticky top-0 z-nav border-b border-ink/10 bg-canvas/90 backdrop-blur">
        <Container className="flex h-16 items-center justify-between">
          <Logo />
          <nav aria-label="Sections" className="hidden items-center gap-6 text-small font-semibold md:flex">
            {["foundations", "components", "patterns", "rules"].map((s) => (
              <a key={s} href={`#${s}`} className="capitalize transition-opacity hover:opacity-60">
                {s}
              </a>
            ))}
          </nav>
          <ThemeToggle />
        </Container>
      </header>

      <Section flush className="pb-16 pt-20 md:pt-28">
        <Container>
          <Caption className="mb-4 font-semibold">Archtaste design system · v1</Caption>
          <DisplayXL className="max-w-[14ch]">Quiet, tight, photographic.</DisplayXL>
          <Body className="mt-6 max-w-xl">
            Every page is built from the tokens and components on this page. Cream and ink carry the interface, photography carries the colour, and type does the talking:
            large, light or medium, tightly tracked.
          </Body>
        </Container>
      </Section>

      <Block id="foundations" title="Foundations" lead="Tokens live in src/design-system/tokens.css and flow into Tailwind. Components never use raw values.">
        <div className="space-y-14">
          <div>
            <Title className="mb-4">Colour</Title>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {colors.map((c) => (
                <div key={c.token}>
                  <div className={cn("h-20 rounded-tile border border-ink/10", c.cls)} />
                  <p className="mt-2 text-small font-semibold">{c.token}</p>
                  <Caption>{c.use}</Caption>
                </div>
              ))}
            </div>
            <Caption className="mt-4">Light and dark values are defined per token; switch the theme in the header to compare.</Caption>
          </div>

          <div>
            <Title className="mb-4">Typography</Title>
            <div className="divide-y divide-ink/10 border-y border-ink/10">
              {typeScale.map((t) => (
                <div key={t.variant} className="grid gap-2 py-5 md:grid-cols-[12rem_1fr] md:gap-8">
                  <div>
                    <p className="text-small font-semibold">text-{t.variant}</p>
                    <Caption>{t.note}</Caption>
                  </div>
                  <Text variant={t.variant} tone={"tone" in t ? t.tone : undefined} as="p" balance={t.variant === "display-xl"}>
                    {t.sample}
                  </Text>
                </div>
              ))}
            </div>
            <Caption className="mt-4">Typefaces: Cardo for headings (regular only), Hanken Grotesk for text and controls.</Caption>
            <p className="mt-3 inline-block -rotate-3 font-hand text-title text-ink-soft">Caveat (font-hand): only for a playful note in a margin.</p>
            <HandNote arrow="down-right" className="mt-4">
              {"HandNote: words and a drawn arrow\n(the philosophy board's captions)"}
            </HandNote>
          </div>

          <div>
            <Title className="mb-4">Shape</Title>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-6">
              {radii.map((r) => (
                <div key={r.token}>
                  <div className={cn("h-24 border border-ink/20 bg-canvas-sunk", radiusClass[r.token])} />
                  <p className="mt-2 text-small font-semibold">{r.token}</p>
                  <Caption>{r.note}</Caption>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <Title className="mb-4">Motion</Title>
              <ul className="space-y-2 text-small">
                <li><b>duration-fast</b> 150ms · hover colour</li>
                <li><b>duration-base</b> 300ms · most transitions</li>
                <li><b>duration-slow</b> 500ms · image zoom, entrances</li>
                <li><b>ease-ds-out</b> default; <b>ease-ds-in</b> for exits</li>
                <li><b>animate-ds-rise</b> entrance · <b>animate-ds-caret</b> blinking caret</li>
              </ul>
              <Caption className="mt-3">Reduced-motion users get near-zero durations automatically.</Caption>
            </div>
            <div>
              <Title className="mb-4">Layout</Title>
              <ul className="space-y-2 text-small">
                <li><b>px-gutter</b> page side padding: the home hero's, 36 board pixels (about 34px on a phone, 60px on a laptop)</li>
                <li><b>py-section</b> vertical rhythm (64 to 140px)</li>
                <li><b>max-w-container</b> none: pages run edge to edge, like the hero</li>
                <li><b>shadow-float</b> the only shadow: floating cards over photos</li>
              </ul>
            </div>
          </div>
        </div>
      </Block>

      <Block id="components" title="Components" lead="Each component owns its variants. Reach for a variant before adding a class.">
        <div className="grid gap-8 md:grid-cols-2">
          <Specimen label="Button · variants (solid, outline, ghost; inverse on dark)">
            <div className="flex flex-wrap items-center gap-3">
              <Button>Explore More</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button shape="pill">Pill</Button>
              <Button disabled>Disabled</Button>
            </div>
          </Specimen>
          <Specimen label="Button · inverse on the deep surface" tone="deep">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="inverse">Plan my stay</Button>
              <Button variant="inverse" shape="pill">Pill</Button>
            </div>
          </Specimen>
          <Specimen label="Button · sizes">
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
              <Button size="icon" aria-label="Menu"><span aria-hidden>→</span></Button>
            </div>
          </Specimen>
          <Specimen label="Chip">
            <div className="flex flex-wrap items-center gap-3">
              <Chip variant="soft">Minimal Zen</Chip>
              <Chip variant="solid">Featured</Chip>
              <Chip variant="outline">8 villas</Chip>
              <Chip variant="soft" size="sm">Small</Chip>
            </div>
          </Specimen>
          <Specimen label="Fields">
            <div className="space-y-5">
              <Field label="Name" hint="As it appears on your booking.">{(p) => <TextField placeholder="Your name" {...p} />}</Field>
              <Field label="Email" error="Enter a valid email address.">{(p) => <TextField type="email" defaultValue="hello@" {...p} />}</Field>
              <Field label="Message">{(p) => <TextArea placeholder="Tell us about your stay" {...p} />}</Field>
            </div>
          </Specimen>
          <Specimen label="Inline field (subscribe, search)">
            <InlineField id="ds-subscribe" label="Email address" buttonLabel="Subscribe" placeholder="Your email, for villas & news" type="email" />
            <Caption className="mt-2">News and new villas, no spam. Unsubscribe anytime.</Caption>
          </Specimen>
          <Specimen label="Link list (active item gets a “/” prefix)">
            <LinkList items={[{ label: "About", to: "#", active: true }, { label: "Destinations", to: "#" }, { label: "Booking", to: "#" }, { label: "FAQ", to: "#" }, { label: "Account", to: "#" }]} />
          </Specimen>
          <Specimen label="Menu button · logo · dots">
            <div className="flex items-center gap-8">
              <MenuButton />
              <MenuButton open />
              <Logo />
              <Logo wordmark={false} />
            </div>
            <Dots className="mt-6" tone="ink" count={5} active={slide} onSelect={setSlide} />
          </Specimen>
        </div>

        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8">
          <Specimen label="Media tile · vary the ratio across a row (0.86 portrait to 1.35 landscape)">
            <div className="no-scrollbar -mx-2 flex items-start gap-3 overflow-x-auto px-2">
              {images.slice(0, 5).map((img, i) => (
                <MediaTile key={img.name} src={img.src} title={img.name} meta={`${i + 2} villas`} ratio={[0.86, 1.12, 0.77, 1.22, 0.9][i]} width={[190, 260, 220, 250, 200][i]} />
              ))}
            </div>
          </Specimen>
          <Specimen label="Phone feed: FeedTabs and FeedItem (below sm)">
            <div className="mx-auto w-full max-w-sm px-gutter">
              <FeedTabs label="Specimen tabs" tabs={[{ label: "All", to: "/design-system", active: true }, { label: "Disconnect", to: "/collections?feeling=disconnect" }]} />
              <FeedItem image={images[0].src} title={images[0].name} subtitle="Lake Como, Italy" meta="From €9,500 / week" to="/collections" />
            </div>
          </Specimen>
          <Specimen label="Bottom sheet (phone filters)">
            <Button variant="outline" onClick={() => setSheetOpen(true)}>Open sheet</Button>
            {sheetOpen && (
              <BottomSheet title="Filter & Sort" onClose={() => setSheetOpen(false)} footer={<Button className="w-full" onClick={() => setSheetOpen(false)}>Apply</Button>}>
                <SheetSection title="Sort by">
                  <SheetChip pressed onClick={() => setSheetOpen(false)}>Relevance</SheetChip>
                  <SheetChip pressed={false} onClick={() => setSheetOpen(false)}>Most accessible</SheetChip>
                </SheetSection>
              </BottomSheet>
            )}
          </Specimen>
          <Specimen label="Pin grid · masonry of image-only tiles; hover a tile for its caption">
            <PinGrid>
              {images.slice(0, 5).map((img, i) => (
                <PinTile key={img.name} src={img.src} title={img.name} meta="Location, Country" facts={["8 guests", "4 bedrooms", "Infinity pool"]} price="From €9,500 / week" tag="Taste" to="/design-system" ratio={[0.7, 1.1, 0.8, 0.66, 1][i]} />
              ))}
            </PinGrid>
          </Specimen>
          <div className="grid gap-8 md:grid-cols-2">
            <Specimen label="Feature card · floating (over photography)" className="relative overflow-hidden p-0">
              <img src={images[2].src} alt="" className="h-72 w-full object-cover" />
              <FeatureCard className="absolute bottom-5 right-5 w-[min(26rem,90%)]" image={images[1].src} title="Hidden Gems" description="Explore our handpicked collection of authentic stays and secluded retreats." action={{ label: "Explore More", to: "/collections" }} />
            </Specimen>
            <Specimen label="Feature card · flat (on a page)">
              <FeatureCard variant="flat" image={images[3].src} title="Hidden Gems" description="Explore our handpicked collection of authentic stays and secluded retreats." action={{ label: "Explore More", to: "/collections" }} />
            </Specimen>
          </div>
          <Specimen label="Section header + link card + icon badge" className="space-y-8">
            <SectionHeader title="How do you want to feel?" lead="Experiences by feeling" action={{ label: "See all →", to: "/collections" }} className="mb-0 md:mb-0" />
            <div className="grid gap-3 sm:grid-cols-2">
              <LinkCard to="/collections" title="I want to disconnect" icon={<Compass strokeWidth={1.5} />} />
              <div className="flex items-center gap-4 rounded-card bg-canvas-sunk p-5">
                <IconBadge shape="circle" size="lg" tone="canvas"><Compass strokeWidth={1.5} /></IconBadge>
                <Caption>IconBadge, circle / lg / canvas</Caption>
              </div>
            </div>
          </Specimen>
          <Specimen label="Eyebrow + ImageFrame">
            <Eyebrow className="mb-4">The nine tastes</Eyebrow>
            <ImageFrame className="aspect-[3/4] w-40">
              <img src={images[1].src} alt="" className="size-full object-cover" />
            </ImageFrame>
          </Specimen>
          <Specimen label="Toggle chips (filters)">
            <div className="flex flex-wrap gap-2">
              <ToggleChip pressed={slide === 1} onClick={() => setSlide(1)}>All</ToggleChip>
              <ToggleChip pressed={slide === 2} onClick={() => setSlide(2)}>Minimal Zen</ToggleChip>
              <ToggleChip pressed={slide === 3} onClick={() => setSlide(3)}>Nature Immersion</ToggleChip>
              <ToggleChip disabled>No villas left</ToggleChip>
            </div>
          </Specimen>
          <Specimen label="Drawer (side panel)">
            <Button variant="outline" shape="pill" onClick={() => setDrawerOpen(true)}>Open drawer</Button>
            <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Filters" footer={<><Button variant="ghost" shape="pill" onClick={() => setDrawerOpen(false)}>Clear all</Button><Button shape="pill" onClick={() => setDrawerOpen(false)}>Show 12 villas</Button></>}>
              <Text variant="body" tone="soft">Body content scrolls; the footer stays pinned.</Text>
            </Drawer>
          </Specimen>
          <Specimen label="Lightbox (photo viewer)">
            <Button variant="outline" shape="pill" onClick={() => setLightbox(0)}>Open photos</Button>
            <Lightbox photos={images.map((img) => ({ src: img.src, caption: img.name }))} index={lightbox} onIndex={setLightbox} label="Specimen" />
          </Specimen>
          <Specimen label="Stepper (guests, rooms)" className="max-w-sm space-y-4">
            <Stepper label="Adults" hint="Ages 13 or above" value={slide} min={1} max={4} onChange={setSlide} />
            <Stepper label="Children" hint="Ages 2–12" value={slide - 1} max={3} onChange={(n) => setSlide(n + 1)} />
          </Specimen>
          <Specimen label="Choice card + step bar (quiz)" className="space-y-4">
            <StepBar total={5} current={Math.min(slide, 4)} />
            <ChoiceCard selected={slide % 2 === 0} onClick={() => setSlide(2)}>Raw textures</ChoiceCard>
            <ChoiceCard selected={slide % 2 === 1} onClick={() => setSlide(1)}>Refined finishes</ChoiceCard>
          </Specimen>
          <Specimen label="Stat, select, page header" className="space-y-6">
            <div className="grid grid-cols-3 gap-6">
              <Stat label="Guests" value="Up to 8" />
              <Stat label="Bedrooms" value={4} />
              <Stat label="From" value="€13,375 / week" />
            </div>
            <SelectField defaultValue=""><option value="">Select a taste archetype</option><option>Minimal Zen</option></SelectField>
            <PageHeader eyebrow="Explore" title="Discover by architectural taste" lead="Begin with the kind of space that speaks to you." className="mb-0 md:mb-0" />
          </Specimen>
          <Specimen label="Numbered list">
            <NumberedList items={[{ title: "Architectural Integrity", description: "Selected for design merit." }, { title: "Design Language", description: "A clear point of view." }]} />
          </Specimen>
          <Specimen label="Display input (type to replace the prompt; Enter or the arrow submits)">
            <DisplayInput
              prefix="Today my soul is longing to"
              words={["disappear", "unwind", "breathe", "wander", "reconnect"]}
              value={prompt}
              onChange={setPrompt}
              onSubmit={setLastSubmit}
              label="Describe the stay you are looking for"
            />
            <Caption className="mt-6 text-center">{lastSubmit ? `Submitted: “${lastSubmit}”` : "Nothing submitted yet."}</Caption>
          </Specimen>
        </div>
      </Block>

      <Block id="patterns" title="Patterns" lead="Composed from the components above. New pages should start from one of these.">
        <div className="space-y-10">
          <div>
            <Title className="mb-1">Split hero</Title>
            <Caption className="mb-4">Cream and photo split at 50%. The headline crosses the seam and changes colour exactly there. Below 768px it stacks and the flip is dropped.</Caption>
            <div className="overflow-hidden rounded-frame border border-ink/10">
              <SplitHero
                className="h-[640px]"
                image={images[2].src}
                headline="Discover the beauty of the world around"
                description="Escape the ordinary and find inspiration in the most breathtaking corners of the globe."
                links={[{ label: "About", to: "#", active: true }, { label: "Destinations", to: "#" }, { label: "Booking", to: "#" }, { label: "FAQ", to: "#" }, { label: "Account", to: "#" }]}
                feature={{ image: images[1].src, title: "Hidden Gems", description: "Explore our handpicked collection of authentic stays and secluded retreats, where nature meets comfort.", action: { label: "Explore More", to: "/collections" } }}
                slides={{ count: 5, active: slide, onSelect: setSlide }}
              />
            </div>
          </div>

          <div>
            <Title className="mb-1">Menu overlay</Title>
            <Caption className="mb-4">Deep surface, large semibold items, cream pill on the current page, cropped tiles either side.</Caption>
            <div className="relative h-[560px] overflow-hidden rounded-frame border border-ink/10 bg-canvas">
              <div className="flex h-full items-center justify-center">
                <Button onClick={() => setMenuOpen(true)}>Open menu</Button>
              </div>
              <MenuOverlay
                open={menuOpen}
                onClose={() => setMenuOpen(false)}
                placement="absolute"
                items={navItems}
                activeKey="popular"
                tiles={{ left: images.slice(0, 3).map((i) => i.src), right: images.slice(3, 6).map((i) => i.src) }}
              />
            </div>
          </div>

          <div>
            <Title className="mb-1">Section tones</Title>
            <Caption className="mb-4">Pages are stacks of Section with a tone: canvas, sunk or deep.</Caption>
            <div className="grid overflow-hidden rounded-frame border border-ink/10 md:grid-cols-3">
              <Section tone="canvas" className="py-12"><Container className="px-8"><Label>Canvas</Label><Body className="mt-2">Default.</Body></Container></Section>
              <Section tone="sunk" className="py-12"><Container className="px-8"><Label>Sunk</Label><Body className="mt-2">Quiet grouping.</Body></Container></Section>
              <Section tone="deep" className="py-12"><Container className="px-8"><Label tone="inverse">Deep</Label><Text className="mt-2" tone="inverse">Inverse moments.</Text></Container></Section>
            </div>
          </div>
        </div>
      </Block>

      <Block id="rules" title="Rules" lead="The short list that keeps every page recognisably Archtaste.">
        <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">
          {[
            ["Monochrome UI", "Cream, ink and deep carry the interface. The only colour on a page comes from photography. Danger red is for errors."],
            ["Type does the talking", "Display type is large and tightly tracked. Light weight is reserved for the prompt; headlines are medium; UI is semibold. Never set type by hand: use Text."],
            ["One radius family", "Frames, tiles, cards, controls, chips, pills: pick the role, not a number."],
            ["Flat, except floating", "No shadows or gradients on surfaces. Only a card floating over a photo gets shadow-float."],
            ["Vary the row", "Media in a row changes height on purpose. Never a uniform grid of identical crops."],
            ["Quiet navigation", "Stacked small links, a hamburger, a full-surface menu with a cream pill on the current page."],
            ["Motion is slow and still", "Fade and rise, 300 to 500ms, ease-out. Text never bounces; when a word changes the slot keeps its width."],
            ["Accessible by default", "Every input has a label, every icon button an aria-label, focus is always visible, and motion respects reduced-motion."],
          ].map(([t, d]) => (
            <div key={t}>
              <Title>{t}</Title>
              <Body className="mt-1">{d}</Body>
            </div>
          ))}
        </div>
      </Block>
    </div>
  );
};

export default DesignSystem;
