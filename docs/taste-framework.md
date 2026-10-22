# Archtaste taste framework and scoring model

The quiz does not sort people into a bucket by one answer. It measures taste along seven dimensions, keeps the full measurement, and then summarises it as a readable profile.

## 1. The seven dimensions

| Dimension | Values | What it captures |
| --- | --- | --- |
| Architectural language | contemporary, vernacular, historic, sculptural, minimalist, eclectic | The idea behind the building |
| Materials | stone, timber, concrete, glass, earth (plaster and clay) | What you want to touch and see |
| Atmosphere | serene, dramatic, intimate, convivial, vibrant | How a place should feel |
| Landscape | forest, mountain, coast, countryside, city | Where it sits |
| Spatial feeling | open, enclosed, fluid, geometric | How you move through it |
| Travel motivation | restore, adventure, inspire, connect, explore, celebrate | Why you are going |
| Stay character | cabin, villa, heritage house, design hotel, coastal retreat | The kind of place you book |

Refinements from the brief's starting list: *eclectic* was added to language (collectors and layered interiors are a distinct taste), *vibrant* replaces "energizing" and "contemplative" is folded into serene and dramatic, and *city* sits under landscape so urban culture can be a preference rather than an absence of nature.

All 35 values are "traits" (`dimension:value`, e.g. `material:timber`). Source of truth: `src/data/taste/traits.ts`.

## 2. The questions

Twelve questions, about 2.5 minutes, one per screen, each with four or five photographs (`src/data/taste/questions.ts`). They are phrased as moments, not labels ("Which place do you walk towards?", "What story should the walls tell?", "Which detail would you photograph?") so people reveal instinct instead of picking "modern" or "traditional".

Each question probes a different mix of dimensions, and each option feeds 2 to 5 traits. Question 12 allows two picks (people often want two stay types); a question's total weight is split across its picks so every question counts equally.

## 3. How a result is calculated

1. **Trait vector.** Every chosen option adds its weights (1 to 3) to the person's trait vector. Two picks on one question each contribute half. The vector is saved with the signup.
2. **Profile affinity.** Each of the nine profiles has a prototype vector (an ideal set of weights, `src/data/taste/profiles.ts`). Affinity is the cosine similarity between the person's vector and the prototype: 1 means the same shape of taste, 0 means nothing in common. Cosine compares shape, not size, so a decisive answerer and a hesitant one get the same treatment.
3. **Primary and secondary.** The highest affinity is the primary profile. The runner-up is shown as a *secondary influence* when its affinity is at least 85% of the primary's (`SECONDARY_RATIO` in `src/lib/taste-engine.ts`). Roughly 60% of people get one.
4. **Dominant preferences.** On the results page, the strongest value in each dimension is shown with its share of that dimension, so the page reflects the person's own answers, not just the label.
5. **Why this profile.** The traits where the person and the profile overlap most are shown as evidence chips.

No single answer decides a result: tests flip every individual answer on every profile's ideal path, and the primary profile stays the same more than 85% of the time.

### What gets stored for later property matching

The trait vector (35 numbers), the raw answers, the primary and secondary profile and the primary affinity. Matching a property is then the same operation as matching a profile: describe the property with the same trait weights and rank by cosine similarity. Properties will not need to be forced into nine categories.

## 4. The nine profiles

| Profile | Core of the taste |
| --- | --- |
| The Quiet Purist | minimalist, timber, serene, restoration |
| The Canopy Dweller | forest, timber, enclosed, cabins |
| The Terracotta Wanderer | vernacular, lime and clay, coast, long afternoons |
| The Shadow Sculptor | sculptural, concrete, fluid space, inspiration |
| The Horizon Seeker | cliffs and ridges, dramatic, adventure |
| The Gallery Wanderer | eclectic, vibrant, city, design hotels |
| The Long-Table Host | convivial, countryside, connection and celebration |
| The Clear-Line Modernist | contemporary, glass, geometric, open |
| The Candlelit Romantic | historic, stone, intimate, heritage houses |

Each has a name, one-line tagline (used on the share card), description, hero image, three-image gallery, atmospheres, experiences and property types.

## 5. Quality checks (`src/test/taste-engine.test.ts`)

- Every trait and photo referenced exists.
- Every profile can win as primary.
- Changing any single answer on a profile's ideal path keeps that profile primary more than 85% of the time.
- 4,000 simulated random answerers land on all nine profiles, none under 5% or over 22% (currently about 7% to 14%), and 25% to 80% get a secondary.

Run with `npm test`. If you change weights or add a profile, these tell you whether the balance still holds.

## 6. Honest limits

- This is a taste profile for inspiration, not a psychological assessment. The results page says so.
- The weights are designed by hand and sanity-checked by simulation, not validated on real users yet. After launch, compare profile distribution to the simulated one and tune.
- There is no urban imagery in the current photo set, so *city* is under-represented in answers. Add city and hotel photography when sourcing.
- Property recommendations are not live. Copy says matched places will be sent as the collection grows.

## 7. Changing things

| To change | Edit |
| --- | --- |
| A photo (swap in Architecture Wave imagery) | `src/data/taste/imagery.ts`. Keep the ids, replace `src`, tune `pos`/`zoom`. Detail crops (material, window) should become real close-ups. |
| A question or option | `src/data/taste/questions.ts` |
| A profile's name, copy or prototype | `src/data/taste/profiles.ts` |
| Secondary threshold | `SECONDARY_RATIO` in `src/lib/taste-engine.ts` |
