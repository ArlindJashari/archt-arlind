# archtaste

A curated collection of exclusive villas, found by architectural taste, with an image quiz that reveals your taste profile.

## Run

```bash
npm install
npm run dev      # http://localhost:8080
npm test         # data integrity and scoring checks
npm run build
```

## Routes

| Path | What it is |
| --- | --- |
| `/` | Home (hero, new villas, tastes, feelings, concierge, journal) |
| `/quiz` | The quiz invitation: intro, how it works, the nine tastes |
| `/quiz/play` | 12-question image quiz (progress is saved, so people can resume) |
| `/result` | Personal profile, share card, email invite |
| `/profiles` | The nine tastes |
| `/p/:id` | Public page for one profile (where shared links land) |
| `/explore`, `/villa/:id` | Browse and view villas |
| `/collections`, `/collections/:id` | Curated collections |
| `/concierge`, `/journal`, `/about`, `/contact` | Services, stories, method, enquiry |
| `/design-system` | Live style guide |

Everything is built from the design system: read [src/design-system/README.md](src/design-system/README.md) before adding UI.

## Before launch

1. **Signup storage.** Set `VITE_SUBSCRIBE_ENDPOINT` to a webhook (Brevo, Mailchimp, Formspree, Zapier, or your own function). Without it, signups work in dev (logged to the console) and show an error in production. The endpoint receives JSON:

   ```json
   {
     "email": "…", "firstName": "…",
     "topics": ["property_matches", "journal"],
     "consent": { "marketing": true, "text": "…", "at": "ISO date" },
     "profile": { "primary": "quiet-purist", "secondary": "candlelit-romantic", "affinity": 0.91 },
     "taste": { "material:timber": 4.5, "…": 0 },
     "answers": { "arrival": ["treehouse"] },
     "source": "quiz-result",
     "attribution": { "utm_source": "instagram" },
     "inviteVariant": "early",
     "subscribedAt": "ISO date"
   }
   ```

   The home-page hero subscribe form posts `{ email, source, subscribedAt }` to the same endpoint.
2. **Photography.** Replace the placeholder images in `src/data/taste/imagery.ts`.
3. **Analytics.** Add Plausible or GA4 to `index.html`; events are already sent (see `docs/brand-and-instagram.md`).
4. **Open Graph image** and a privacy policy page.

## Docs

- [Taste framework and scoring](docs/taste-framework.md)
- [Brand direction and Instagram plan](docs/brand-and-instagram.md)
- [Design system](src/design-system/README.md)
