# Archtaste

React + Vite + Tailwind. The home hero (`src/components/home/HeroSection.tsx`) is finished and loved: do not modify it unless asked.

## UI work: always use the Soho Editorial design system (`@/design-system`)

All new pages and components built from scratch **must** use `@/design-system` (tokens, Tailwind utilities, and components). Read `src/design-system/README.md` first and check `/design-system` in the running app for live specimens and page blueprints.

- **Tokens only — no raw values**: Never write raw hex, arbitrary font sizes (`text-[13px]`), custom radii, or `shadow-lg`. Use semantic tokens (`bg-canvas`, `bg-canvas-sunk`, `bg-clay`, `bg-deep`, `text-ink`, `text-ink-soft`, `border-ink/15`, `rounded-control`, `rounded-tile`, `shadow-float`, `px-gutter`, `py-section`).
- **Typography**: Always set type via `Text` (or its presets `DisplayXL`, `Display`, `Headline`, `Title`, `Body`, `Caption`, `Label`, `Eyebrow`). Headings use Cardo (weight 400, untracked); UI and body use Hanken Grotesk.
- **Spacing**: vertical rhythm uses only `py-section`, `gap-block` / `mt-block` and `mb-stack`. Never hand-set section padding.
- **Weights**: Hanken Grotesk at 400 and 500 only.
- **Copy**: no em dashes, plain and specific, sentence case. See "Copy" in the design system README.
- **0px square geometry**: Frames, photos, cards, buttons, inputs, select dropdowns, Filter & Sort sheets, chips and toasts are strictly square (`0px`). Full rounding is reserved exclusively for avatars, indicator dots, and the frozen hero search pill.
- **Forms & controls**: Always build forms with `Field`, `TextField`, `SelectField` (custom Soho Radix dropdown — never use native HTML `<select>`), `TextArea`, `InlineField`, `Stepper`, and `Button` from `@/design-system`, with Soho-styled `sonner` toasts.
- **Page structure**: Wrap every new inner page in `PageLayout` (`src/components/PageLayout.tsx`) and compose it as a stack of `Section` (`canvas` | `sunk` | `deep`) + `Container`. Open with `PageHeader` or `ListingHeader`; use `ListingGrid` + `ListingCard` (switching to `FeedItem` below `sm` via `usePhone()`), `PhotoRow`, `PinGrid`, or editorial blocks (`PhotoBanner`, `FeatureSplit`, `TextSplit`, `TextLink`).
- **Extend the system, don't fork locally**: If a new page needs a token or component variant, add it to `src/design-system/`, export it from `src/design-system/index.ts`, document it in `src/design-system/README.md`, and add a live specimen on `src/pages/DesignSystem.tsx`.
- **Legacy primitives**: Do not build new pages with the untouched shadcn primitives in `src/components/ui` (only `sonner` and `calendar` are restyled for use) or legacy v1 blocks (`SplitHero`, `MenuOverlay`, `MediaTile`, `FeatureCard`).

## Dev

- Dev server: `node_modules/.bin/vite --port 8080`
- Types: `npx tsc -p tsconfig.app.json --noEmit`
- Lint: `npx eslint <files>`
- Build: `npm run build`
