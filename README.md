# Worn With Care

[![CI](https://github.com/elizabethxuu/wornwith-app/actions/workflows/ci.yml/badge.svg)](https://github.com/elizabethxuu/wornwith-app/actions/workflows/ci.yml)

**A digital product passport for fashion, designed as a product people want to open, not a compliance page they have to.**

Scan a garment's tag and you get its story: where it was made, how to care for it, what it costs the planet, and what to do when you are finished with it. Every claim is meant to show where it comes from, so the passport never promises more than it can prove.

**Live:** https://wornwith.care &nbsp;|&nbsp; **Languages:** [English](https://wornwith.care/en) · [Français](https://wornwith.care/fr) · [Português](https://wornwith.care/pt) &nbsp;|&nbsp; **Case study:** [docs/product-case-study.md](docs/product-case-study.md)

<p align="center">
  <a href="docs/screenshots/demo.mp4"><img src="docs/screenshots/demo.gif" width="260" alt="A walk through the passport: overview, journey, materials, care, environment, next chapter, story, ownership and wardrobe"></a>
  <br><sub><a href="docs/screenshots/demo.mp4">Watch the full-quality video</a></sub>
</p>

<p>
  <img src="docs/screenshots/01-overview.png" width="31%" alt="Passport overview for a wool coat">
  <img src="docs/screenshots/02-journey.png" width="31%" alt="The coat's journey from farm to Paris">
  <img src="docs/screenshots/03-materials.png" width="31%" alt="The supply chain: wool farm, mill, ship and retail">
</p>
<p>
  <img src="docs/screenshots/04-environment.png" width="31%" alt="Environmental impact metrics">
  <img src="docs/screenshots/05-story.png" width="31%" alt="The coat's story on a map">
  <img src="docs/screenshots/06-wardrobe.png" width="31%" alt="Ask your wardrobe, with today's edit">
</p>

> **Prototype notice.** This is an independent portfolio project built around one demonstration garment, a black wool coat, with tools to make passports for other pieces. The garment details and sustainability figures are illustrative and have not been independently verified. Worn With Care is not an audit or certification body, is not an official EU verification system, and is not affiliated with any brand shown. It does not claim ESPR compliance.

## The problem

The EU's Ecodesign for Sustainable Products Regulation (ESPR) introduces digital product passports across many product groups, and the rules for textiles are still being defined. The regulation sets out what information must exist. It does not say what the experience should feel like, and the easy default is a PDF behind a link in the footer.

I wanted to find out whether a passport can be both honest and genuinely good to use, and whether it can give a brand a lasting relationship with the person who owns the garment.

## Who it is for

- **The considered shopper.** Buys fewer, better things. Wants to know where a garment came from and how to make it last. Today gets either nothing or a disclosure page that reads like a warranty card.
- **The brand.** Needs to publish product information anyway, and could turn that obligation into an ongoing channel after the sale.

It is deliberately not for the price-driven, low-consideration shopper.

## What it does

### For the owner

| Area | What you can do |
| --- | --- |
| **Overview** | See the garment, its identity and composition, with a short story and the coat imagined on the runway |
| **Footprint** | See the coat's carbon footprint as one number before the details, with impact estimates compared with a category average |
| **Passport data** | Read the full passport laid out the way the EU frames a textile passport under ESPR, with every line marked as on file, an estimate, or still to come from the brand |
| **Journey** | Follow the garment from wool farm to mill, ship and retail, with locations and audit information, and collect a passport stamp at each stop |
| **Chain of custody** | Each journey stop has its own attestation on Base, each referencing the one before, so the stops form a checkable chain |
| **Care** | Get care guidance that responds to how often the garment is worn, add the care rhythm to your calendar, and photograph a mark, pilling or a pulled thread to get the gentlest fix for this fabric |
| **Ownership** | Log purchase details, condition and personal "moments" with the garment |
| **Next chapter** | Route the garment to resale, donation, repair or recycling, or hand it to the next owner with a link that carries its story and stamps |
| **Scan** | Scan a tag with the camera: a Worn With Care passport, a GS1 Digital Link (the standard most likely to sit behind EU passports), any web address, or a plain barcode |
| **Add any garment** | Photograph a care label and the piece; the label is read, you check it, and it's saved as your own passport, marked as added by you rather than the brand. Optionally turn a snapshot into a clean studio photo |
| **Wardrobe** | Keep several pieces together, ask your wardrobe a question by text or voice, get a weather-aware "Today's Edit" and Morning Brief, and log the books you read in each piece |
| **Search** | Search every passport section and garment from the header, in any of the three languages, accents optional |
| **Listening Room** | Pair the garment's mood with music, opening a matching search in Spotify |
| **Sharing** | Share by link, QR code, PDF export or an Instagram story card, and print a physical tag. An NFC sticker in the garment opens the passport on any phone |
| **Verify** | Check that the passport record matches a fingerprint published on Base through the Ethereum Attestation Service (see [docs/signed-record.md](docs/signed-record.md)) |
| **Voice** | Ask out loud, record voice notes and hear narration, using ElevenLabs text-to-speech and speech-to-text (needs an API key; recordings still save without one) |
| **Languages** | English, French and Portuguese, with the language in the URL (`/en`, `/fr`, `/pt`) |

### For brands and accounts (built, switched on with Supabase)

| Area | What it does |
| --- | --- |
| **Brand portal** | At `?mode=brand`, a brand uploads a spreadsheet of products, checks each passport, publishes them, and prints a sheet of QR tags with one serial per physical piece |
| **Claiming and handover** | The first owner claims a piece by scanning its tag; ownership only changes through a claim or an accepted handover, and the history of owners is kept |
| **Accounts and sync** | Sign in with an emailed link (no passwords) to keep a wardrobe and its photos on every device. Until accounts are configured, nothing about sign-in appears and everything stays in the browser. Setup: [docs/accounts-setup.md](docs/accounts-setup.md) |

## Product decisions

- **Distinguish where information comes from.** Brand or manufacturer information, owner records, estimates and demonstration data are different things and should look different. The prototype labels demonstration values as illustrative rather than dressing them up as verified.
- **Show where each claim comes from.** Audit and chemical claims carry a status (for example Pending verification or Not available) and say what evidence would be needed. A cited reference number is shown as cited, never as verified.
- **Do not overclaim.** No claims of independent verification, regulatory compliance, blockchain anchoring or brand endorsement without evidence. A QR code opens a page; by itself it does not prove a garment is authentic.
- **Make the garment the focal point.** Quiet editorial design (ivory, near-black, muted rose, serif headings) so the information feels considered, not like a dashboard.
- **Make links dependable.** Language lives in the URL, so a shared link opens in the right language and survives a refresh. The live passport is the default on both phone and desktop, and the presentation deck is an explicit option (`?mode=deck`).
- **Be honest about who signed.** Every journey stop is on Base today, but Worn With Care's wallet recorded them, not the suppliers. The page says "supplier signature pending" rather than implying the mill signed.
- **Separate the brand's word from the owner's.** A passport an owner makes from a care label is marked as added by them, never presented as brand data.
- **Scope on purpose.** One fully realised garment carries the experience. The brand portal and "add any garment" show how it scales, without commerce or a real brand's catalogue.

## What is real and what is not

| Built and working | Illustrative or not yet built |
| --- | --- |
| The full passport experience for the demonstration coat | All garment data and impact figures are sample data. The extra sample pieces (a silk dress, linen trousers) are invented and labelled as such |
| EN / FR / PT with language URLs | No independent audit, lab testing or verification has taken place |
| QR, link sharing, PDF export, printable tag, all using one clean address | Accounts, sync, the brand portal and ownership claims are built but switched off until a Supabase project is configured. Until then owner data stays in the browser, and only waitlist sign-ups are stored on a server |
| Camera scanning of passport links, GS1 Digital Links and barcodes | The brand-side incentive model is a hypothesis, not yet tested with a real brand |
| Verify panel that checks the record's fingerprint on Base ([published attestation](https://base.easscan.org/attestation/view/0x7c63c8e472de1463d64cef70d95b68dfc6fefdc699025e174e922a09c5ea946e), December 2026), plus a four-stop chain of custody | The record proves who published it and that it hasn't changed, not that the garment details are true. Every stop is signed by Worn With Care, not yet by suppliers |
| Photo care check, care-label reading and studio photos (when the AI keys are configured); photos are sent for one answer and not stored | AI answers can be wrong; care advice is labelled as guidance |
| AI-assisted reflections on saved moments, labelled as an interpretation | Textile passport requirements under ESPR are not final |
| Waitlist at wornwith.care/waitlist | The Apple Wallet pass is built but stays hidden until Apple certificates are set up |

## What I would measure in a pilot

There is no brand pilot yet. These are the metrics I would track from day one:

- **Scan-to-read-through:** share of sessions that get past the overview.
- **Moment-logging rate:** share of owners who complete the ownership prompt, as a signal of real buy-in.
- **Return visits:** owners reopening the passport after purchase.
- **First-party data yield:** structured data per garment (moments, repairs, resale intent).

## Risks and next steps

1. **Data provenance.** Environmental figures need a defensible sourcing method and a clear liability model before real use.
2. **Scalable data model.** Passports now come from records, and brands can publish from a spreadsheet. A real catalogue still needs many mills, certificates and versioned supply chains.
3. **Supplier signatures.** Have each supplier sign its own stop in the chain of custody with its own wallet.
4. **Extend claim status labels.** The audit and chemical claims show a status today, and the passport data sheet marks each line. Bring the same evidence trail to materials, environmental figures and origin.
5. **Brand validation.** Test the brand portal, and the resale and repair routing idea, against a real brand's numbers.
6. **Regulation.** Track the textile requirements as they are finalised.

## How it was built

Designed and built solo, end to end: product definition, UX, content, translation, front end and deployment. Planned in Figma, built with AI-assisted tools (Claude and Cursor), and deployed on Vercel.

**Stack:** React, TypeScript, Vite, Tailwind CSS, Vercel serverless functions and Web Analytics, Supabase (optional accounts, photo storage, brand passports), ElevenLabs (voice), Gemini and Claude (AI reflections, photo care check, care-label reading), Gemini image model (studio photos), ZXing (camera scanning), Upstash Redis (waitlist and rate limits), Ethereum Attestation Service on Base (signed record and chain of custody), Open-Meteo (weather), react-simple-maps, jsPDF, QR code generation, Lucide icons.

## Project structure

- `src/`: the React app (screens, components, translations and helpers; garment records in `src/lib/items/`)
- `api/`: Vercel serverless functions for AI reflections, the photo care check and label reading, studio photos, voice narration, transcription, the waitlist and the Apple Wallet pass
- `supabase/`: the database schema for accounts, photos, ownership and brand passports
- `public/`: images, video and icons
- `docs/`: the product case study, how the signed record works, setup notes (accounts, Wallet pass and waitlist) and screenshots
- `scripts/`: builds the search index and language pages, checks the bundle size, prepares the signed record and generates voice lines
- `vercel.json`: routing for the /en, /fr and /pt language paths and the waitlist page
- `.env.example`: template for environment variables (no real keys)

## Run it locally

```bash
git clone https://github.com/elizabethxuu/wornwith-app.git
cd wornwith-app
npm install
npm run dev
```

```bash
npm run dev      # development server
npm run build    # type checks and production build
npm run lint     # Oxlint
npm test         # API, scanning, brand spreadsheet, custody chain, handover, language URL, saved-data, signed-record and copy tests (Node's built-in test runner)
npm run preview  # preview the built frontend
```

The AI features run as Vercel serverless functions in `api/` and need provider keys set in the deployment environment (see `.env.example`). Accounts need `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (see [docs/accounts-setup.md](docs/accounts-setup.md)); without them the app runs with everything saved in the browser. Never commit real keys. The plain Vite dev server does not run the `api/` functions.

## Deployment

Vite front end with an `api/` folder for Vercel functions, served at https://wornwith.care. Review changes on a branch, run `npm run lint`, `npm test` and `npm run build` (a GitHub Action runs the same checks on every pull request), check a Vercel preview, then promote.

## About

Worn With Care is by [Elizabeth Xu](https://www.elizabeth-xu.com). Read the case study on her portfolio at [elizabeth-xu.com/wornwith](https://www.elizabeth-xu.com/wornwith).

## License

Code is released under the [MIT License](LICENSE). The Worn With Care name, logo and garment imagery are © 2026 Elizabeth Xu, all rights reserved.
