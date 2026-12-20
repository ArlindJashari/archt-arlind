# Archtaste spatial identity framework

Archtaste begins with a visual quiz, not a search form. The person chooses scenes that draw them in; the system reads those choices, reveals a spatial identity and immediately curates a short list of villas.

## 1. Twelve visual scenes

The active quiz is sourced from `src/data/taste/questions.ts`: twelve one-screen scenarios with four or five photographs each. The copy is framed as moments and situations rather than a list of style preferences. The scenes avoid destination selection and amenity checklists.

Each option contributes weighted evidence to a 35-trait vector. Question 12 allows up to two choices; the question's total influence is shared across the selected options so that one question does not dominate the result.

## 2. Trait scoring and internal profiles

Seven descriptive dimensions retain the detailed evidence:

| Dimension | Values |
| --- | --- |
| Architectural language | contemporary, vernacular, historic, sculptural, minimalist, eclectic |
| Materials | stone, timber, concrete, glass, earth |
| Atmosphere | serene, dramatic, intimate, convivial, vibrant |
| Landscape | forest, mountain, coast, countryside, city |
| Spatial feeling | open, enclosed, fluid, geometric |
| Travel motivation | restore, adventure, inspire, connect, explore, celebrate |
| Stay character | cabin, villa, heritage, hotel, coastal |

The trait vector is scored against the nine internal profile prototypes in `src/data/taste/profiles.ts` using cosine similarity. The runner-up remains available as a secondary influence when it is close enough to the primary.

## 3. Eight public spatial identities

The visitor-facing product uses eight consistent identity names, aligned with the vocabulary already used to describe the villa collection. The internal nine-profile scoring model is not exposed as nine competing public categories.

| Public identity | Internal scoring profile(s) |
| --- | --- |
| Minimal Zen | The Quiet Purist |
| Mediterranean Soul | The Terracotta Wanderer; The Candlelit Romantic |
| Modern Statement | The Clear-Line Modernist |
| Nature Immersion | The Canopy Dweller |
| Sculptural Escape | The Shadow Sculptor |
| Art House Living | The Gallery Wanderer |
| Family Sanctuary | The Long-Table Host |
| Secluded Luxury | The Horizon Seeker |

The two Mediterranean scoring profiles resolve to one public identity. This keeps all pages, filters, villa explanations and share links speaking one language without discarding the finer-grained evidence.

## 4. Four visual axes

The reveal page translates the person's vector into four readable directions:

1. **Energy:** Stillness ↔ Stimulation (PAD arousal, with novelty-seeking signals)
2. **Emotional tone:** Restorative ↔ Expressive (a visitor-facing translation of PAD pleasure)
3. **Spatial feeling:** Sheltered ↔ Expansive (a spatial translation of PAD dominance/control)
4. **Place relationship:** Rooted ↔ Exploratory (place attachment versus novelty/exploration)

The axes are a product interpretation of ideas from the PAD affect model, sensation-seeking research and place-attachment theory. The quiz weights are hand-authored hypotheses, not a validated psychometric scale or a clinical assessment. They must not be presented as a scientifically diagnosed personality type. The reveal UI says plainly that the result is a creative reading of spatial taste.

The weights are designed by hand and sanity-checked in code, not yet validated on real users. After launch, compare quiz completion, identity distribution, match engagement and booking enquiries before adjusting the weights.

## 5. Villa matching

The first shortlist contains up to five villas. Ranking uses the primary villa archetype, secondary archetype, and the architectural and atmospheric details recorded for each house. Each card states why the villa appears for that identity. The villa records remain the source of truth; the matcher does not invent amenities or availability.

When a quiz is skipped, the same shortlist can start from a provisional identity inferred from the visitor's text. The current prompt interpreter is deterministic and rule-based: it maps descriptive language to identity terms, reorders villas using the text, and extracts an explicit ISO date and guest count when present. It does not call an LLM or the paused Concierge service. That keeps the path reliable while avoiding a false claim that the broken chat service powers matching. A future model-based interpreter can be added behind this stable fallback.

Date and guest details carry into the villa page's stay planner. Dates are not a live availability feed; the house team confirms availability during enquiry.

## 6. Share links and returning visitors

The 9:16 story card links and QR code resolve to the public identity route `/p/:id`. The public route is independent of local quiz state, so the recipient can open the identity and take the quiz themselves. A returning visitor's saved result is used to show their identity and first villa matches on the landing page.

## 7. Quality checks

Run:

```bash
npm test
npm run build
```

The tests cover the twelve active visual scenes, their photo and trait references, the eight public identity mapping, axis bounds, deterministic prompt interpretation and villa shortlist generation.

## 8. Changing the framework

| To change | Edit |
| --- | --- |
| A scene, option or weight | `src/data/taste/questions.ts` |
| A trait label or dimension | `src/data/taste/traits.ts` |
| An internal profile prototype | `src/data/taste/profiles.ts` |
| A public identity's copy, photographs or mapping | `src/data/taste/identities.ts` |
| Four axis interpretation | `identityAxes` in `src/lib/identity-matching.ts` |
| Villa ranking and reasons | `src/lib/identity-matching.ts` and the villa records in `src/data/villas.ts` |
