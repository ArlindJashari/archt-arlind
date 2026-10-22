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

**Colour** (semantic, never literal): `backdrop`, `canvas`, `canvas-sunk`, `deep`, `ink`, `ink-soft`, `ink-subtle`, `ink-ghost`, `on-deep`, `on-image`, `danger`. Opacity works: `border-ink/15`.

**Radius**: `frame` (stage corners), `tile` (images), `card`, `control` (buttons, inputs), `chip`, `full`.

**Type roles** (`text-*`): `display-xl`, `display`, `headline`, `menu`, `title`, `body`, `small`, `caption`, `micro`. Each bundles size, leading, tracking and default weight.

**Layout**: `px-gutter`, `py-section`, `max-w-container`. **Elevation**: `shadow-float` only. **Motion**: `duration-fast|base|slow`, `ease-ds-out|ease-ds-in`, `animate-ds-rise`, `animate-ds-caret`. **Layers**: `z-nav`, `z-overlay`, `z-toast`.

## Components

| Component | Purpose | Variants |
| --- | --- | --- |
| `Text` (+ `DisplayXL`, `Display`, `Headline`, `Title`, `Body`, `Caption`, `Label`) | All typography | `variant` (role), `tone` (ink, soft, subtle, ghost, inverse, image, inherit), `weight`, `balance`, `as` |
| `Button` | Actions | `variant` solid / inverse / outline / ghost; `size` sm / md / lg / icon-sm / icon / icon-lg; `shape` control / pill; `asChild` |
| `Chip` | Tags and labels | `variant` solid / soft / outline / inverse; `size` sm / md |
| `Logo`, `LogoMark` | Brand | `wordmark` |
| `MenuButton` | Hamburger and close | `open` |
| `LinkList` | Quiet stacked links, "/" on the active one | `tone` ink / inverse / image |
| `MediaTile` | Image with name, meta and optional detail line | `ratio`, `width`, `to`, `overlay` (badges, slideshows), `footer` (extra copy) |
| `FeatureCard` | Thumbnail, title, copy, action | `variant` floating / flat |
| `Dots` | Carousel pagination | `tone` image / ink |
| `TextField`, `TextArea`, `SelectField`, `Field`, `InlineField` | Forms | `Field` wires label, hint, error and aria |
| `DisplayInput` | The signature prompt line | `prefix`, `words`, `onSubmit` |
| `Container`, `Section`, `Stage` | Layout | `Section tone` canvas / sunk / deep; `Stage framed` |
| `PageHeader` | Opening block of an inner page: back link, eyebrow, title, lead, meta | `size` default / xl, `align` start / center |
| `ToggleChip` | Filters. Exposes `aria-pressed` | `pressed` |
| `ChoiceCard` | Full-width selectable answer (quiz) | `selected` |
| `Stat` | Caption over value: practical details | |
| `NumberedList` | Hairline numbered rows | `layout` stacked / columns |
| `StepBar` | Segmented progress | `total`, `current` |
| `Eyebrow` | Small uppercase overline | `tone` |
| `ArchFrame` | The doorway image frame (brand shape for profile imagery) | give it an aspect ratio, 3/4 standard |
| `SectionHeader` | Title, lead, quiet link, optional controls: opens every section | `align` start / center, `tone` ink / inverse, `action`, `aside` |
| `IconBadge` | Holder for one line icon | `shape` circle / square, `size` md / lg, `tone` canvas / outline |
| `LinkCard` | Whole-card link with icon, title, hint | |
| `MenuOverlay` | Full-surface navigation | `placement` fixed / absolute, `tiles`, `activeKey` |
| `SplitHero`, `SplitContrast` | Hero variant B with the colour-flipping headline | |

## Rules

1. **No raw values.** No hex, no `text-[13px]`, no `rounded-[14px]`, no `shadow-lg`. If something is missing, add a token and document it here.
2. **Type goes through `Text`.** Pick a role and tone; do not size or colour by hand. Light weight (300) is for the display prompt only.
3. **Monochrome UI.** Colour comes from photography. `danger` is for errors only.
4. **One radius family.** Choose by role: frame, tile, card, control, chip, full.
5. **Flat surfaces.** Only a card floating over a photo gets `shadow-float`. No gradients on surfaces; the one exception is a scrim over photography (`from-deep/80 to-transparent`) so text on a photo stays legible.
6. **Vary media in a row.** Change `ratio` across tiles; avoid a uniform grid of identical crops.
7. **Calm motion.** 300 to 500ms, ease-out, fade and rise. Text never bounces; when a word swaps, reserve the widest word's width.
8. **Accessible by default.** Labelled inputs, `aria-label` on icon buttons, visible focus, reduced-motion respected. Do not remove focus outlines.
9. **No arbitrary background utilities on controls.** `tailwind-merge` can mistake `bg-[right_1rem_center]` for a colour and drop `bg-transparent`. Use inline style for background size, position and image.
10. **Compose, do not fork.** Need a variant? Add it to the component with `cva`, document it on `/design-system`, then use it.

## Migrated so far

Every page, including the quiz funnel (`/quiz`, `/quiz/play`, `/result`, `/profiles`, `/p/:id`): Home (below the hero), Explore, Quiz, Villa detail, Collections, Collection detail, Concierge, Journal, About, Contact, 404, plus `Navbar`, `Footer`, `PhotoGallery`, `AIConcierge` and `VillaCard`. Inner pages use `PageLayout` (navbar, main, footer) and stacks of `Section` + `Container`.

Still on the older shadcn tokens: the primitives in `src/components/ui` (dialog, sheet, tabs, ...), which nothing in the app renders yet. The home hero is intentionally its own implementation. The old helper classes (`.text-label`, `.section-title`, ...) have been deleted from `index.css`.

## Building a page

```tsx
import { Section, Container, Headline, Body, Button, MediaTile } from "@/design-system";

<Section>
  <Container>
    <Headline>Villas shaped by their landscape</Headline>
    <Body className="mt-3 max-w-xl">...</Body>
    <Button asChild className="mt-6"><Link to="/explore">Explore</Link></Button>
  </Container>
</Section>
```

Pages are stacks of `Section`s (canvas, sunk, deep) with `Container` inside. Start heroes from `SplitHero` or `DisplayInput`.

## Adding to the system

1. Token needed? Add it to `tokens.css` (light and dark), then to `tailwind-preset.ts`.
2. Component: put it in `components/`, use `cva` for variants, `forwardRef` for DOM components, export from `index.ts`.
3. Add a specimen on `src/pages/DesignSystem.tsx` and a row in the table above.
