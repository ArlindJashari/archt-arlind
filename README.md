# archtaste

A curated collection of architecturally distinctive villas, matched to your spatial identity through twelve visual scenes.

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
| `/` | Identity-first landing page, with returning-user villa matches |
| `/quiz` | Redirects to the first visual scene |
| `/quiz/play` | Twelve-scene visual identity quiz (progress is saved, so people can resume) |
| `/result` | Identity reveal, four spatial axes and 9:16 share card |
| `/profiles` | The eight public spatial identities |
| `/p/:id` | Public identity page (the destination of a shared story card) |
| `/matches` | Three-to-five villa shortlist, refined by an optional natural-language note |
| `/explore`, `/villa/:id` | Browse and view villas; date and guest details carry into the enquiry |
| `/collections`, `/collections/:id` | The full collection, ranked by identity with only date and guest planning controls |
| `/concierge`, `/journal`, `/about`, `/contact` | Services, stories, method, enquiry |
| `/design-system` | Live style guide |

Everything is built from the design system: read [src/design-system/README.md](src/design-system/README.md) before adding UI.

## Before launch

1. **Inquiry delivery.** Set `VITE_INQUIRY_ENDPOINT` to an HTTPS endpoint that accepts enquiry JSON (`kind`, `source`, `name`, `email`, dates/guests, spatial identity, optional villa/property details, message and `submittedAt`) and returns a 2xx response only after accepting the enquiry. Configure CORS, server-side validation and rate limiting. The form does not show success or count a conversion when this endpoint is missing or returns an error.
2. **Signup storage.** Set `VITE_SUBSCRIBE_ENDPOINT` to a webhook (Brevo, Mailchimp, Formspree, Zapier, or your own function). Without it, signups work in dev (logged to the console) and show an error in production. The endpoint receives JSON:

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
3. **Photography.** Replace the placeholder images in `src/data/taste/imagery.ts`.
4. **Analytics.** Add Plausible or GA4 to `index.html`; events are already sent (see `docs/brand-and-instagram.md`).
5. **Open Graph image** and a privacy policy page.

## Docs

- [Taste framework and scoring](docs/taste-framework.md)
- [Brand direction and Instagram plan](docs/brand-and-instagram.md)
- [Design system](src/design-system/README.md)
