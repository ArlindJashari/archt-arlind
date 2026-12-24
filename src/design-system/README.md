# Archtaste Design System (v2: Soho Editorial)

Live interactive reference: run the app and open `/design-system`.

Archtaste uses a **Soho House–inspired editorial visual language**: warm white (`#FFFEF7`), pale stone (`#F0EEEB`), pure black ink, terracotta clay (`#80493D`), Cardo serif headings (regular 400, untracked), Hanken Grotesk UI/body typography, and **0px square geometry** so photography carries the colour on every page.

Every new page and component built from scratch must be composed from `@/design-system`.

---

## Structure

| Path | Role |
| --- | --- |
| `src/design-system/tokens.css` | Single source of truth for CSS variables (light & `.dark`): colours, radii, fluid type scale, layout measures, elevation, motion, z-index. |
| `src/design-system/tailwind-preset.ts` | Maps `--ds-*` tokens onto Tailwind utilities (`bg-canvas`, `bg-canvas-sunk`, `text-ink-soft`, `rounded-control`, `text-headline`, `px-gutter`, ...). |
| `src/design-system/cn.ts` | `cn()` (`clsx` + custom `tailwind-merge`) aware of all custom font sizes, radii, max-widths and shadows. Always use this inside UI code. |
| `src/design-system/components/` | All design-system components. Always import from `@/design-system`. |
| `src/pages/DesignSystem.tsx` | Live `/design-system` interactive specimen & blueprint manual. |

---

## Tokens

### Colour (semantic, light & `.dark`)

| Group | Tokens | Light → Dark | Usage |
| --- | --- | --- | --- |
| **Surfaces** | `canvas` | `#FFFEF7` → `#000000` | Default page surface |
| | `canvas-sunk` | `#F0EEEB` → `#1A1A1A` | Pale stone contrast bands, sunk heroes, photo frames, dropdown hover fills |
| | `deep` | `#000000` → `#000000` | Inverse dark bands, Lightbox |
| | `strip` | `#000000` → `#FFFFFF` | Desktop top announcement strip |
| | `clay` | `#80493D` → `#80493D` | Terracotta `FeatureSplit` ground (paired with `text-on-image`) |
| | `night` | `#000000` → `#000000` | Scrims over photography (black in both themes) |
| | `backdrop` | `#A79E93` → `#1A1A1A` | Taupe backdrop behind framed stages |
| **Ink & Accents** | `ink` | `#000000` → `#FFFEF7` | Primary text, solid buttons, active borders, inverse footer ground |
| | `ink-soft` | `#504C44` → `#B8B3A8` | Secondary copy, placeholders, subtitles (WCAG AA 5.6:1) |
| | `ink-subtle` | `#666158` → `#A09B91` | Captions, eyebrows, metadata (WCAG AA 4.7:1) |
| | `ink-ghost` | `#B7B1AB` → `#6F6A65` | Disabled calendar dates, quiet prompt hints |
| | `on-strip` | `#FFFFFF` → `#000000` | Text on `bg-strip` |
| | `on-deep` | `#FFFFFF` → `#FFFFFF` | Text on `bg-deep` |
| | `on-image` | `#FFFFFF` → `#FFFFFF` | Text on photography & `bg-clay` |
| | `brand` | `#420002` → `#F3C5A1` | Oxblood / peach brand accent |
| | `danger` | `#BE342D` → `#F0786E` | Validation errors only |
| **Mood Washes** | `--ds-mood-{celebrate,disconnect,inspired,nature,family,privacy}` | Pastel washes | Surface washes only, never text |

Opacity modifiers work on every Tailwind colour token (`border-ink/15`, `bg-canvas-sunk/60`, `hover:border-ink/40`).

### Typography

- **Cardo (`font-serif`)**: Weight `400` only, normal tracking (`0`). Automatically applied by `Text` heading variants (`display-xl`, `display`, `headline`, `lead`, `menu`, `title`) and `h1–h3` in `index.css`.
- **Hanken Grotesk (`font-sans`)**: Two weights only: `400` to read, `500` for names, labels, buttons and the selected state. Never `font-light`, `font-semibold` or `font-bold`.
- **Caveat (`font-hand`)**: Strictly for `HandNote` annotations on `/philosophy`.

| Role (`text-*`) | Font | Size & Leading | Default Weight | Usage |
| --- | --- | --- | --- | --- |
| `display-xl` | Cardo | `clamp(2.75rem, 0.8rem + 5.4vw, 6.25rem)` · `1.1` | 400 | Statement heroes, 404 |
| `display` | Cardo | `clamp(1.75rem, 0.6rem + 3.4vw, 3.5rem)` · `1.25` | 400 | The `h1` of every inner page (`PageHeader`, villa name, taste profile), feature banners (tops out at 56px) |
| `headline` | Cardo | `clamp(1.5rem, 1.125rem + 1.53vw, 2.5rem)` · `1.25` | 400 | Every section title (`h2`), and the `h1` of listing pages (Collections, Journal) |
| `lead` | Cardo | `clamp(1.375rem, 1rem + 1vw, 1.75rem)` · `1.3` | 400 | Centered statements (villa page) |
| `title` | Cardo | `1.25rem` (20px) · `1.3` | 400 | `PhotoRow` titles, subsections, `FeedItem` titles |
| `body` | Hanken Grotesk | `1rem` (16px) · `1.55` | 400 | Running copy, mobile form inputs |
| `nav` | Hanken Grotesk | `1rem` (16px) · `1.35` | 400 | Desktop `Navbar` links |
| `small` | Hanken Grotesk | `0.875rem` (14px) · `1.3` | 400, 500 | Card names, desktop inputs, buttons, filter chips |
| `caption` | Hanken Grotesk | `0.75rem` (12px) · `1.45` | 400 | Metadata, field hints & errors |
| `banner` | Hanken Grotesk | `0.75rem` (12px) · `1.4` | 400 | Top announcement strip |
| `micro` | Hanken Grotesk | `0.6875rem` (11px) · `1.2` (`+0.02em`) | 500 | `Eyebrow` (with `uppercase tracking-eyebrow`), badges, `BottomNav` |

### Shape & Radius

- **Core geometry (`0px` square)**: `rounded-frame`, `rounded-tile`, `rounded-card`, `rounded-control`, `rounded-chip`, `rounded-sheet`, `rounded-action` are all `0px`. Buttons, inputs, select menus, Filter & Sort sheets, cards, chips, toasts and photographs are strictly square.
- **Scoped rounding exceptions**: `rounded-pill` / `rounded-full` (`9999px`) are reserved exclusively for avatars, indicator dots, and the frozen hero search pill.

### Layout, Chrome, Elevation & Motion

- **Gutter**: `px-gutter` (`24px`, `16px` phone), `max-w-container` (`none`, full-bleed with gutters).
- **Vertical rhythm**: three steps, on an 8px grid. Never set a section's padding or a header's margin by hand.

  | Utility | Desktop (`lg+`) | Tablet | Phone | Use |
  | --- | --- | --- | --- | --- |
  | `py-section` | `80px` | `64px` | `40px` | Above and below every section (`Section` sets it) |
  | `gap-block`, `mt-block` | `64px` | `48px` | `40px` | Between two groups inside one section |
  | `mb-stack` | `40px` | `32px` | `24px` | From a header to its content (`SectionHeader`, `PageHeader` set it) |

  Smaller gaps come from Tailwind: title to lead `mt-4`, copy to buttons `mt-6`, tiles `gap-3`, form fields `gap-6`.
- **Header measures**: `--ds-strip-h` (`40px` on `lg+`, `0px` below `lg`); `--ds-nav-h` (`108px` on `lg+`, `52px` on compact).
- **Elevation**: Flat by default. `shadow-float` is the only shadow (open `SelectField` menu, Sonner toasts, story card preview).
- **Motion**: `duration-fast` (`150ms`), `duration-base` (`300ms`), `duration-slow` (`500ms`), `ease-ds-out`, `ease-ds-in`, `animate-ds-rise`, `animate-ds-pop`, `animate-ds-drift`, plus site-wide `ScrollMotion` (Lenis smooth scroll + `.ds-reveal`; add `data-lenis-prevent` on scrollable overlays/menus).
- **Holding the page still**: overlays call `lockScroll()` and the function it returns to let go. Never set `overflow` on `html` or `body` by hand, and never hold the page under a text field on a touch screen: it stays stuck once the keyboard closes.
- **Layers**: `z-nav` (`50`), `z-overlay` (`60`), `z-toast` (`100`).

---

## Site Chrome (`PageLayout`)

Wrap every inner page in `PageLayout` (`src/components/PageLayout.tsx`):
- **`Navbar`**: Desktop (`lg+`) renders a `40px` `bg-strip text-on-strip` announcement strip over a `68px` `bg-canvas` bar (pages left, centered `LogoMark`, Search / Journal / Plan my stay / `ThemeToggle` right). Compact (`< lg`) drops the strip to a `52px` bar with optional `headerRow`, `chipsRow` or `tabs`.
- **`Footer`**: Inverse band (`bg-ink text-canvas`) with 3 link columns, newsletter signup and centered `LogoMark`.
- **`BottomNav`**: Fixed mobile/tablet bottom navigation (`< lg`), hidden on `/villa/*` (where `BookingBar` takes the bottom edge).

---

## Component Catalog

### Typography & Brand
| Component | Purpose | Key Props / Variants |
| --- | --- | --- |
| `Text` (+ `DisplayXL`, `Display`, `Headline`, `Title`, `Body`, `Caption`, `Label`) | All typography | `variant`, `tone` (`ink`, `soft`, `subtle`, `ghost`, `inverse`, `image`, `inherit`), `weight`, `balance`, `as` |
| `Eyebrow` | Small uppercase overline | `tone` |
| `Logo`, `LogoMark` | Hairline arch mark + normal-weight wordmark (`currentColor`) | `wordmark` |
| `Stat` | Caption over title value | `label`, `value` |
| `HandNote` | Handwritten note + drawn arrow (`/philosophy` only) | `arrow`, `turn` |

### Layout & Headers
| Component | Purpose | Key Props / Variants |
| --- | --- | --- |
| `Section`, `Container`, `Stage` | Vertical page bands & gutter container | `Section tone` (`canvas` / `sunk` / `deep`), `flush`; `Stage framed` |
| `PageHeader` | Opening block for inner pages (back link, eyebrow, title, lead, meta) | `size` (`default` / `xl`), `align` (`start` / `center`) |
| `ListingHeader` | Centered Soho listing opening (Collections, Journal) | `title`, `lead`, `quietTitle` |
| `SectionHeader` | Title, lead, quiet link and optional right-side controls. `label` names the section beside the title, `rest` continues it in softer ink | `label`, `rest`, `align`, `tone` (`ink` / `inverse`), `action`, `aside` |

### Actions & Forms (Soho Style)
| Component | Purpose | Key Props / Variants |
| --- | --- | --- |
| `Button` | Primary & secondary actions (0px square) | `variant` (`solid` / `outline` / `ghost` / `inverse`), `size` (`sm` / `md` / `lg` / `icon-sm` / `icon` / `icon-lg`), `shape` (`control` / `pill` / `round`), `asChild` |
| `TextLink` | Plain underlined editorial link | `to`, `onClick` |
| `Field` | Accessible label + control + hint/error wrapper | `label`, `hint`, `error`, render-prop `children` |
| `TextField`, `TextArea` | Square hairline text inputs (`h-11`, `border-ink/15`, `focus-visible:border-ink`) | Standard HTML attributes |
| `SelectField` | Custom Soho Radix dropdown (0px square, `bg-canvas`, `bg-canvas-sunk` highlight, `Check` indicator, optional descriptions & clear row, never OS-native `<select>`) | `options` (`{ value, label, description?, disabled? }[]`), `value`, `onValueChange`, `placeholder`, `clearLabel` |
| `InlineField` | Input + button inside one square hairline bar | `label`, `buttonLabel`, `loading` |
| `Stepper` | Counted quantity selector (guests, bedrooms) | `label`, `hint`, `value`, `min`, `max`, `onChange` |

### Navigation, Filters & Overlays
| Component | Purpose | Key Props / Variants |
| --- | --- | --- |
| `ChipRow` | Sticky horizontal category bar with optional pinned `lead` (Filters button); without one, chips scroll edge to edge | `chips`, `label`, `lead`, `docked` |
| `FeedTabs` | Horizontal mobile tab row with active underline | `tabs`, `label` |
| `ToggleChip` | Filter toggle button (`aria-pressed`) | `pressed`, `size` (`md` / `lg`), `disabled` |
| `RemoveChip` | Chosen filter; the whole tag removes it (44px hit area) | `label`, `onRemove` |
| `Chip` | Static label/badge | `variant` (`soft` / `solid` / `outline` / `inverse`), `size` (`sm` / `md`) |
| `BottomSheet`, `SheetSection`, `SheetChip` | Filter & Sort modal sheet (bottom sheet on phone, centered dialog on `md+`) | `title`, `onClear`, `canClear`, `footer`; `SheetSection columns` = equal-width grid |
| `Drawer` | Right-aligned slide-over panel with pinned footer | `open`, `onClose`, `title`, `footer` |
| `Lightbox` | Full-screen dark photo viewer with thumbnail strip & keyboard arrows | `photos`, `index`, `onIndex`, `label` |
| `Dots`, `StepBar`, `ChoiceCard`, `NumberedList`, `IconBadge` | Indicators, quiz steps/choices, hairline numbered lists, line icon frames | See component types |
| `Sonner` (`@/components/ui/sonner`) | Soho-styled toast notifications (`rounded-control`, `bg-canvas`, `border-ink/20`, `shadow-float`) | `toast(...)`, `toast.success(...)`, `toast.error(...)` |

### Listings, Media & Editorial Blocks
| Component | Purpose | Key Props / Variants |
| --- | --- | --- |
| `ListingGrid`, `ListingCard` | Primary Soho listing grid: 4 square cols `lg`, 3 `md`, 2 mobile, `12px` gap | `image` or `media`, `name`, `line`, `meta`, `badge`, `to` |
| `FeedItem` | Phone-only (`usePhone()`) edge-to-edge 4:3 photo + title/subtitle/meta and an outline button | `image`, `title`, `subtitle`, `meta`, `to`, `action`, `badge` |
| `PhotoRow` | Horizontal titled row with prev/next arrows (`330×403` portrait on `bg-canvas-sunk`, or `square`) | `title`, `aside`, `items`, `square` |
| `PinGrid`, `PinTile` | Multi-column masonry with varied aspect ratios & optional flush `end` card | `ratio`, `title`, `meta`, `facts`, `price`, `tag`, `to` |
| `PhotoBanner` | Full-bleed edge-to-edge photo with scrim & centered/bottom serif copy | `media`, `place` (`centre` / `foot`) |
| `FeatureSplit` | Terracotta (`bg-clay`) 2-column feature with inset square photo + tall photo | `title`, `inset`, `media` |
| `TextSplit` | Two-column editorial split: copy left, square photo right | `title`, `media` |
| `ImageFrame`, `usePhone`, `useCompact`, `ScrollMotion` | Photo wrapper, responsive breakpoint hooks (`< 640px`, `< 1024px`), site motion | |

> **Legacy v1 components** still exported for compatibility (`SplitHero`, `MenuOverlay`, `DisplayInput`, `MediaTile`, `FeatureCard`, `LinkCard`, `LinkList`, `MenuButton`, `TornEdge`): do not use these on new pages, prefer the Soho primitives above.

---

## Live Page Blueprints

| Route | Chrome | Pattern |
| --- | --- | --- |
| `/` | `Navbar` + `Footer` + `BottomNav` | `HeroSection` (frozen) → `TasteSection` (`ToggleChip` + `PinGrid`) → `AboutSection` → `ReadySection` → `FaqSection` |
| `/collections` | `PageLayout` (`headerRow`, `chipsRow`) | `ChipRow` + `FilterSheet` (`BottomSheet`) → `ListingGrid` / `VillaCardListing` (`FeedItem` on phone) |
| `/villa/:id` | `PageLayout` (bare) | `VillaHero` → `Statement` → `Feature` → `PhotoRow` → `Trio` → `StayInvite` → `PhotoRow` → `BookingBar` + `Lightbox` |
| `/result` | `PageLayout` | `Section(sunk)` centered hero → Regional `ListingGrid` sections → 7-dimension `ListingGrid` → `TasteStoryShare` → `Section(sunk)` Split CTA |
| `/journal` | `PageLayout` (`tabs`) | `ListingHeader` → `ListingGrid` + `ListingCard` (`FeedItem` on phone) |
| `/contact` | `PageLayout` | `Section` → `Container(max-w-3xl)` → `PageHeader` → `Field` + `TextField` + `SelectField` + `TextArea` + `Button(lg)` |
| `/membership`, `/sign-in` | `PageLayout` | `Section` → `Container(max-w-xl)` → `PageHeader(center)` → `Field` + `TextField` + `Button(lg)` |
| `/philosophy` | `Navbar` + `BottomNav` | Horizontal scroll `Stage(canvas)` editorial board with `HandNote` & `Logo` |
| `*` (404) | `PageLayout` | `Section` → `Container(text-center)` → `PageHeader(center, xl)` → `Button(lg)` |

---

## Building a New Page from Scratch

1. **Wrap in `PageLayout`** so the page inherits `Navbar`, `Footer`, `BottomNav`, and `--ds-nav-h` offset.
2. **Stack `Section` + `Container`**: alternate `tone="canvas"` and `tone="sunk"` (or `FeatureSplit` / `PhotoBanner`) for visual rhythm.
3. **Open with `PageHeader` or `ListingHeader`**: never hand-style `<h1>` tags.
4. **Use `ListingGrid` + `ListingCard`** for catalogs and galleries, switching to `FeedItem` below `sm` via `usePhone()`.
5. **Use `Field` + `TextField` / `SelectField` / `TextArea` + `Button`** for all forms, and `toast` from `sonner` for submission feedback.
6. **Check light & dark mode** (`ThemeToggle`) and mobile (`< 640px`) before finishing.

---

## Copy

- Plain words and specific facts: what the house has, where it is, who built it.
- No em dashes. Use a full stop, a comma or a colon.
- Sentence case for titles and buttons. Straight quotes.
- Avoid "not X, but Y", three adjectives in a row, endings like "creating a sense of...", and words such as curated, seamless, nestled, vibrant, sanctuary, testament, effortless, unforgettable.
- `lib/themes.ts` and `lib/company.ts` read the villa text to filter the collection. After editing a villa, check it still matches the same filters.

---

## Rules

1. **No raw values.** No hex codes, no `text-[13px]`, no `rounded-[12px]`, no `shadow-lg`. Add missing tokens to `tokens.css` + `tailwind-preset.ts`.
2. **Type goes through `Text`.** Cardo 400 untracked for headings; Hanken Grotesk for everything else.
3. **Warm monochrome UI.** Photography supplies colour; `clay` is for `FeatureSplit`, `danger` is for errors only.
4. **0px square corners.** Every surface, card, button, input, select menu, Filter & Sort sheet, and chip is 0px square. Only avatars, dots, and the frozen hero search pill are round.
5. **No native `<select>` dropdowns.** Always use `SelectField` from `@/design-system`.
6. **Flat surfaces.** Reserve `shadow-float` for floating menus, toasts and story previews.
7. **Calm motion & accessibility.** 150–500ms `ease-ds-out`, labelled inputs, `aria-label` on icon buttons, visible focus outlines, `data-lenis-prevent` on scrollable popovers, reduced-motion respected.
8. **Extend, never fork.** Add new tokens/variants to `src/design-system/`, export from `index.ts`, document in this README, and add a specimen to `src/pages/DesignSystem.tsx`.
