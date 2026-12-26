# Mathe-Fuchs 1. Klasse (CH)

A standalone, mobile-first math practice web app aligned with the Swiss **Lehrplan 21** 1st-grade curriculum. Built with React, TypeScript, Tailwind CSS v4, Express, Firebase Auth (Google Sign-In), and Firestore Enterprise.

## Features

- **6 Curriculum Categories:**
  1. *Zählen & Mengen* (Counting & Quantities in the 20-frame)
  2. *Verliebte Zahlen* (Number bonds to 10 & 20)
  3. *Plus & Minus bis 20* (with optional *Zehnerübergang* / bridging 10 & missing operands)
  4. *Verdoppeln & Halbieren* (Doubling & Halving)
  5. *Zahlen vergleichen (`<`, `>`, `=`)* (Comparing numbers & expressions)
  6. *Schweizer Geld (`CHF` / `Rp.`)* (Counting Swiss Francs & Rappen coins)
- **3 Difficulty Levels:** Level 1 (up to 10, visual helper always shown), Level 2 (up to 20, optional bridging 10), Level 3 (bridging 10, missing operands, mental math).
- **Interactive 20-Frame (*Zwanzigerfeld*):** Clean 5+5 split CSS grid where every dot keeps the exact same size on all screen widths. Children can tap empty circles to add helper markers while counting.
- **Bilingual (`de-CH` / `en`):** Swiss German spelling (`ss`) by default, toggleable to English.
- **Per-Child Cloud Persistence:** Each child profile stores its own difficulty level, bridging preference, active categories, stars, streak, best streak, and full attempt history synced across devices.
- **Parent Controls (*Elternbereich*):** Passwordless by design—manage child profiles, configure per-child tasks & difficulty, view category/10-day analytics and weak-spot suggestions, and export CSV/TSV.
- **Mobile-First & PWA-Ready:** Zero Google Sites chrome or floating overlays, responsive down to `320px`, safe-area padding, and home-screen installable manifest.

## Local Development

```bash
bun install
bun run dev
```

For production build and serving locally:

```bash
bun run build
npm start
```

The Express server listens on `PORT` (default `8080`) and serves the compiled SPA from `dist/`.

## Security Rules & Deployment

- Firestore schema blueprint: `firebase-blueprint.json`
- Firestore security rules: `firestore.rules` (release with `gcloud alpha firebase security-rules release`)
- Deployed to Google Cloud Run via `gcloud alpha run deploy`.
