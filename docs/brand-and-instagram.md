# Archtaste brand direction and Instagram plan

Built on the design system already in the repo (`src/design-system`, live at `/design-system`), not a new one.

## 1. Brand idea

**Discover your taste in places.** Archtaste sits between an independent architecture publication and a hospitality brand: it shows rather than sells, and treats taste as something personal and worth keeping.

Voice: calm, specific, a little wry. Short sentences. Name materials and moments ("lime-washed plaster", "the lit window on the cliff"), never adjectives like "stunning" or "luxury". Never promise what is not live (property matches are "coming").

## 2. Visual identity

| Element | Direction |
| --- | --- |
| Colour | Cream canvas, near-black ink, deep blue-black for inverse sections. Photography supplies all colour. (Tokens in `tokens.css`.) |
| Type | Figtree: large, tightly tracked display; quiet small text. Recommendation for later: add one editorial serif for profile names and pull quotes only, to make the wordmark more distinctive on Instagram. |
| Mark | The keyhole arch (`LogoMark`): a doorway with an opening. It echoes the arch frame used for imagery. |
| Signature device | **The arch frame** (`ArchFrame`): profile photography is always cropped as a doorway. It is the recognisable shape on the site, on cards and in the Instagram grid. |
| Layout | Full-bleed photography, generous whitespace, hairline rules, numbered lists. |
| Motion | Slow image crossfades on the hero, a short rise on screen change, a gentle zoom on hover. Reduced-motion is respected. |
| Image direction | Architecture with atmosphere: golden or storm light, natural materials, evidence of life (a lit window, a laid table). No people posing, no staged pool selfies, no stock-hotel interiors. Alternate wide scene, close material detail and interior. |

## 3. Instagram strategy

**Goal for phase one:** turn Architecture Wave's audience into quiz takers, then into subscribers.

**Profile:** @archtaste. Bio: "Discover your taste in places. 12 images, 2 minutes ↓". Link: `/?utm_source=instagram&utm_medium=bio`.

**Content pillars (weekly rhythm)**

1. **The nine tastes** (the core series). One carousel per profile: slide 1 the name in an arch crop, 2 to 4 materials and atmosphere, 5 "Is this you?" with the quiz link sticker. Nine weeks, then repeat with new angles.
2. **This or that.** Story polls using quiz questions ("Which surface would you touch first?"). Cheap, high-engagement, and doubles as pre-testing for new questions.
3. **Material and detail.** Single-image posts of a surface, doorway or window, captioned with the profile it belongs to.
4. **Your results.** Resharing followers' cards (with permission). This is the loop the share card is built for.
5. **From Architecture Wave.** Cross-posts to the parent account pointing to the quiz.

**Launch sequence**

- Week 0: three teaser posts from Architecture Wave ("What's your taste in places?") and a story countdown.
- Week 1: launch post and reel (a 15-second pass through quiz screens), pinned; link in both bios.
- Weeks 2 to 9: one tastes carousel per week, two story polls, daily story reshares of results.

**Measure** (events already fire from the site; connect Plausible or GA4 to see them): `landing_view` by `utm_source`, `quiz_start`, `quiz_complete`, `result_view`, `share_click` and `share_download` by profile, `subscribe_submit` by variant.

## 4. The share card

A 1080×1920 Story and a 1080×1350 feed version, drawn in the browser from the profile photo: logo, "my taste in places", profile name, tagline, three atmosphere tags, "Discover your taste in places." and a QR code that leads to the landing page tagged `utm_source=share&utm_medium=qr&utm_campaign=<profile>`. On phones, **Share** opens the native sheet with the image attached (Instagram Stories, WhatsApp and others); elsewhere it saves the image. Also on the page: Save image, WhatsApp link and Copy link (to `/p/<profile>`, a public page for that profile).

## 5. Email invite experiment

New visitors are randomly assigned (and remembered) to one of two arrangements of the results page:

- **early**: the email invite appears straight after the reveal.
- **late**: it appears after the profile detail and the share card.

The result is always visible without email in both. To read the test, compare by `variant`: `subscribe_submit ÷ result_view` (conversion) against `share_click ÷ result_view` (sharing) and the completion rate. If "early" lifts signups without lowering sharing, keep it. Sample size matters: wait for a few hundred results per arm before deciding.

## 6. Still to decide

- Whether to adopt an editorial serif for display names.
- Final photography (see imagery notes in `taste-framework.md`).
- A privacy policy and terms page (linked from the consent line before launch).
