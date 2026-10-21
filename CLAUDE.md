# Archtaste

React + Vite + Tailwind. The home hero (`src/components/home/HeroSection.tsx`) is finished and loved: do not modify it unless asked.

## UI work: use the design system

All new pages and components must be built with `@/design-system` (tokens, Tailwind names, components). Read `src/design-system/README.md` first and check `/design-system` in the running app for specimens.

- No raw hex, arbitrary sizes, or ad-hoc shadows/radii: use tokens (`bg-canvas`, `text-ink`, `rounded-tile`, `text-headline`, ...).
- Set type with `Text` (or its presets); build pages from `Section` + `Container`.
- Need something new? Add the token/variant to the design system and document it on `/design-system` rather than styling locally.
- Existing pages still use the older shadcn tokens; migrate them to the design system only when asked.

## Dev

`node_modules/.bin/vite --port 8080` (the preview launcher cannot read ~/Downloads on this machine). Lint: `npx eslint <files>`. Types: `npx tsc -p tsconfig.app.json --noEmit`.
