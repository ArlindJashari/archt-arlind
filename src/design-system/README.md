# Archtaste design system

Live reference: run the app and open `/design-system`.

Derived from the reference boards: a cream-and-ink interface where photography supplies all colour, display type is large and tightly tracked, and navigation is quiet (stacked links, a hamburger, a full-surface menu).

## Structure

| Path | What it is |
| --- | --- |
| `tokens.css` | Source of truth: colour, radius, layout, type scale, shadow, motion, z-index. Light and `.dark` values. |
| `tailwind-preset.ts` | Maps tokens to Tailwind names (`bg-canvas`, `text-ink-soft`, `rounded-tile`, `text-display`, ...). Registered in `tailwind.config.ts`. |
| `cn.ts` | `cn()` = clsx + tailwind-merge that knows our custom scale names. Always use this, not the one in `@/lib/utils`, inside the design system. |
| `components/` | The components. Import everything from `@/design-system`. |

The shadcn components in `src/components/ui` and their tokens (`bg-background`, `text-foreground`, ...) are untouched and still work. New work uses this system; existing pages can be migrated one at a time.

## Tokens

**Colour** (semantic, never literal): `backdrop`, `canvas`, `canvas-sunk`, `deep`, `ink`, `ink-soft`, `ink-subtle`, `ink-ghost`, `on-deep`, `on-image`, `danger`, `brand` (the logo mark only). Opacity works: `border-ink/15`.

**Typefaces** (after Soho House): Cardo for headings (`font-serif`, 400 only, built into the `Text` heading roles), Hanken Grotesk for everything else.

**Radius**: `frame` and `tile` are 0, photographs are square-cornered (portraits 3:4, landscapes 4:3); `card`, `control`, `chip` are 0 too: buttons, search pill, chips and cards are square. `rounded-full` is only for dots, progress bars and typing indicators.

**Type roles** (`text-*`): `display-xl`, `display`, `headline`, `menu`, `title`, `body`, `small`, `caption`, `micro`. Each bundles size, leading, tracking and default weight.

**Layout**: `px-gutter`, `py-section`, `max-w-container`. **Elevation**: `shadow-float` only. **Motion**: `duration-fast|base|slow`, `ease-ds-out|ease-ds-in`, `animate-ds-rise`, `animate-ds-caret`, `animate-ds-pop` (a message popping in; set the transform origin), `animate-ds-typing` (typing-indicator dot; stagger with `animation-delay`). **Layers**: `z-nav`, `z-overlay`, `z-toast`.

## Header

`Navbar` follows Soho Home: a strip (`bg-strip` with `text-on-strip`: black with white words, white with black words in dark mode; `text-banner`, light) with currency, newsletter line, Sign in and Membership; under it a bar with pages left, `LogoMark` centred (in the bar's own colour, `h-6`), Search, Journal and Plan my stay right (68px from `lg`, 56px with icons below). Links use `text-nav`. Both stay fixed.

## Phones (below `sm`)

Home keeps its search pill; inner pages search through the header icon. Collections adds feeling tabs (`PageLayout tabs`). Use `FeedItem` for photo lists and `usePhone()` to choose between feed and grid.

## Components

| Component | Purpose | Variants |
| --- | --- | --- |
| `Text` (+ `DisplayXL`, `Display`, `Headline`, `Title`, `Body`, `Caption`, `Label`) | All typography | `variant` (role), `tone` (ink, soft, subtle, ghost, inverse, image, inherit), `weight`, `balance`, `as` |
| `Button` | Actions | `variant` solid / inverse / outline / ghost; `size` sm / md / lg / icon-sm / icon / icon-lg; `shape` control / pill / round (Soho House pill, the quiz page only); `asChild` |
| `Chip` | Tags and labels | `variant` solid / soft / outline / inverse; `size` sm / md |
| `Logo`, `LogoMark` | Brand: the line mark, an arched opening in a stepped frame traced in one colour and a hairline (`fill-brand` on page surfaces, inherited colour on photos and dark bands). `logoPath` is the outline (320x375) for canvas drawing; `public/favicon.svg` is the same shape | `wordmark` |
| `MenuButton` | Hamburger and close | `open` |
| `LinkList` | Quiet stacked links, "/" on the active one | `tone` ink / inverse / image |
| `MediaTile` | Image with name, meta and optional detail line | `ratio`, `width`, `to`, `overlay` (badges, slideshows), `footer` (extra copy) |
| `PinTile` / `PinGrid` | Pinterest-style masonry: image-only tiles whose caption and tag appear on hover or focus; tiles go to the shortest column, and each column scrolls at its own speed (`shifts`). Pass `end` (a closing card) to make the grid end flush: it fills the shortest column and the other columns' last photos grow to match | `ratio` (vary per tile), `title`, `meta`, `facts`, `price`, `tag`, `to`; `captionBelow` for straight grids (name and place always under the photo, details on hover; the Collections page) |
| `ScrollMotion` | Site-wide motion, mounted once in `App`: eased wheel scrolling (Lenis) and scroll reveal. Every Section's blocks rise in as they enter the viewport; items of `grid`, `columns-*` and `flex-wrap` rows stagger. No markup needed | Parallax: `data-parallax` (or `="0.14"`) on an image inside a clipped frame drifts it inside the frame; `data-parallax-shift="40"` (px, negative = slower), `data-parallax-x` (px) and `data-parallax-rotate` (deg) move a layer relative to its parent, at rest when the parent is centred. Opt out of reveal with `data-reveal="off"`; native scrolling inside `[data-lenis-prevent]`, dialogs and boxes that can scroll the way the wheel goes (a sideways row under a vertical wheel stays eased); off under reduced motion |
| `TornEdge` | Torn-paper bottom edge for page content; hang it at `absolute inset-x-0 top-full` | Not used at present (the footer is a plain dark band) |
| `FeatureCard` | Thumbnail, title, copy, action | `variant` floating / flat |
| `FeedItem` | One entry of the phone feed: edge-to-edge 4:3 photo, then title, subtitle and meta with an arrow; the whole entry is the link. Phones only (pick with `usePhone`); sits directly in a `Container` | `meta`, `to`, `badge` |
| `ChipRow` | One line of square 44px chips after Airbnb's category row, with an optional lead (the Filters button) and a divider; sticky under the header, centred when it fits, scrolls sideways only (Collections) | `chips` (label, to, active), `lead` |
| `BottomSheet`, `SheetSection`, `SheetChip` | The phone's filter sheet after Unsplash (Collections): handle, close, title, Clear, 44px pills, pinned action (`rounded-sheet`, `rounded-pill`, `rounded-action`) | `title`, `onClear`, `footer` |
| `PhotoRow` | Titled sideways row of portrait cards (330x403) on a sunk band, arrows beside the title (villa pages) | `items` (image, name, meta, to or onClick), `aside` |
| `ListingHeader`, `ListingGrid`, `ListingCard` | Listing pages after Soho Home: centred title, then square cards four to a row on a desktop (three on a tablet, two on a phone), 12px apart, name and details under each (Collections, Journal, The tastes) | `line`, `meta`, `badge`, `to` |
| `FeedTabs` | One sideways-scrolling line of tabs, current underlined (Collections on phones) | `tabs` (label, to, active) |
| `Dots` | Carousel pagination | `tone` image / ink |
| `TextField`, `TextArea`, `SelectField`, `Field`, `InlineField` | Forms | `Field` wires label, hint, error and aria |
| `DisplayInput` | The signature prompt line | `prefix`, `words`, `onSubmit` |
| `Container`, `Section`, `Stage` | Layout | `Section tone` canvas / sunk / deep; `Stage framed` |
| `PageHeader` | Opening block of an inner page: back link, eyebrow, title, lead, meta | `size` default / xl, `align` start / center |
| `ToggleChip` | Filters. Exposes `aria-pressed`; `disabled` fades an option that would leave nothing to show | `pressed`, `size` md (filter rows) / lg (bold category pills with an icon) |
| `Drawer` | Side panel sliding in from the right over a scrim. Escape, scrim and close button dismiss it; focus moves in and back | `title`, `footer` (pinned actions) |
| `Lightbox` | Full-screen photo viewer on the deep surface (villa profile). Arrows and keys step through, Escape closes | `photos` (src, caption), `index` (null closes), `onIndex` |
| `Stepper` | A counted quantity (guests, rooms): label and hint, minus, value, plus | `min`, `max`, `hint` |
| `ChoiceCard` | Full-width selectable answer (quiz) | `selected` |
| `Stat` | Caption over value: practical details | |
| `NumberedList` | Hairline numbered rows | `layout` stacked / columns |
| `StepBar` | Segmented progress | `total`, `current` |
| `Eyebrow` | Small uppercase overline | `tone` |
| `ImageFrame` | Rounded photo container (`rounded-tile`) | give it an aspect ratio |
| `SectionHeader` | Title, lead, quiet link, optional controls: opens every section | `align` start / center, `tone` ink / inverse, `action`, `aside` |
| `IconBadge` | Holder for one line icon | `shape` circle / square, `size` md / lg, `tone` canvas / outline |
| `LinkCard` | Whole-card link with icon, title, hint | |
| `MenuOverlay` | Full-surface navigation | `placement` fixed / absolute, `tiles`, `activeKey` |
| `SplitHero`, `SplitContrast` | Hero variant B with the colour-flipping headline. The home page "about" card is a custom two-column composition instead (see `AboutSplit`) | `chrome` (logo and menu button), `framed`, `leftTone`, `eyebrow`, `stats`, `lightHeadline`, `headingAs` |

## Rules

1. **No raw values.** No hex, no `text-[13px]`, no `rounded-[14px]`, no `shadow-lg`. If something is missing, add a token and document it here.
2. **Type goes through `Text`.** Pick a role and tone; do not size or colour by hand. Light weight (300) is for the display prompt only.
3. **Monochrome UI.** Colour comes from photography. `danger` is for errors only.
4. **Square corners.** Use the role (frame, tile, card, control, chip), all 0. Do not add rounding.
5. **Flat surfaces.** Only a card floating over a photo gets `shadow-float`. No gradients on surfaces; the one exception is a scrim over photography (`from-deep/80 to-transparent`) so text on a photo stays legible.
6. **Vary media in a row.** Change `ratio` across tiles; avoid a uniform grid of identical crops.
7. **Calm motion.** 300 to 500ms, ease-out, fade and rise. Text never bounces; when a word swaps, reserve the widest word's width.
8. **Accessible by default.** Labelled inputs, `aria-label` on icon buttons, visible focus, reduced-motion respected. Do not remove focus outlines.
9. **No arbitrary background utilities on controls.** `tailwind-merge` can mistake `bg-[right_1rem_center]` for a colour and drop `bg-transparent`. Use inline style for background size, position and image.
10. **Compose, do not fork.** Need a variant? Add it to the component with `cva`, document it on `/design-system`, then use it.

## Migrated so far

Every page, including the quiz funnel (`/quiz/play`, `/result`, `/profiles`, `/p/:id`): Home (below the hero), Collections (the villa finder), Quiz, Villa detail, Concierge, Journal, About, Contact, 404, plus `Navbar`, `Footer`, `PhotoGallery`, `AIConcierge` and `VillaCard`. Inner pages use `PageLayout` (navbar, main, footer) and stacks of `Section` + `Container`.

Still on the older shadcn tokens: the primitives in `src/components/ui` (dialog, sheet, tabs, ...), which nothing in the app renders yet. The home hero is intentionally its own implementation. The old helper classes (`.text-label`, `.section-title`, ...) have been deleted from `index.css`.

## Building a page

```tsx
import { Section, Container, Headline, Body, Button, MediaTile } from "@/design-system";

<Section>
  <Container>
    <Headline>Villas shaped by their landscape</Headline>
    <Body className="mt-3 max-w-xl">...</Body>
    <Button asChild className="mt-6"><Link to="/collections">Collections</Link></Button>
  </Container>
</Section>
```

Pages are stacks of `Section`s (canvas, sunk, deep) with `Container` inside. Start heroes from `SplitHero` or `DisplayInput`.

## Adding to the system

1. Token needed? Add it to `tokens.css` (light and dark), then to `tailwind-preset.ts`.
2. Component: put it in `components/`, use `cva` for variants, `forwardRef` for DOM components, export from `index.ts`.
3. Add a specimen on `src/pages/DesignSystem.tsx` and a row in the table above.

## Editorial blocks

`PhotoBanner`, `FeatureSplit` (on `bg-clay`), `TextSplit` and `TextLink` follow Soho Home's front page; `PhotoRow square` is its category row.
