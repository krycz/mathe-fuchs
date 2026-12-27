# Mathe-Fuchs (CH • Lehrplan 21)

> [!TIP]
> **Open the live app:** **[mathe-fuchs.cloud.run](https://mathe-fuchs.cloud.run)** — works on phones, tablets, and desktops (no installation required).

[Launch App (Production)](https://mathe-fuchs.cloud.run) · [User Guide (English)](https://mathe-fuchs.cloud.run/help/en.html) · [Benutzerhandbuch (Deutsch)](https://mathe-fuchs.cloud.run/help/de.html)

A standalone, mobile-first math practice web app aligned with the Swiss **Lehrplan 21** curriculum, featuring a modular curriculum registry supporting **1. Klasse** (Zyklus 1) and **3. Klasse** (Zyklus 2), extensible to additional grades and subjects.

## Preview

| Practice (1. Klasse & 20-Frame) | Parent Controls (Progress Analytics) |
| --- | --- |
| ![Mathe-Fuchs 1. Klasse Übungsansicht mit Zwanzigerfeld und Zifferntastatur](public/help/images/de/practice-g1.png) | ![Elternbereich Lernfortschritt mit Kennzahlen, Übungstipp und Diagrammen](public/help/images/de/parent-progress.png) |

## Modular Curricula

Curricula live under `src/curricula/` and register via `src/curricula/registry.ts`. Each child profile is assigned a fixed grade (editable by parents in *Elternbereich*) with independent per-module settings.

### 1. Klasse (Zyklus 1 — `math-g1`)
- **6 Core Topics:** *Zählen & Mengen*, *Verliebte Zahlen*, *Plus & Minus bis 20*, *Verdoppeln & Halbieren*, *Zahlen vergleichen (`<`, `>`, `=`)*, *Schweizer Geld (`CHF` / `Rp.`)*.
- **Visual Aids:** Interactive 20-frame (*Zwanzigerfeld*), doubling/halving rows, comparison dot bars, Swiss coins.

### 3. Klasse (Zyklus 2 — `math-g3`)
- **6 Core Topics (enabled by default):**
  1. *Tausenderraum & Stellenwerte (`H`·`Z`·`E`)* — Dienes blocks, place-value composition, complements to `100` & `1'000`, number line, comparing up to `1'000`.
  2. *Plus & Minus bis 1'000* — Step-by-step mental arithmetic across hundreds, missing operands, doubling & halving up to `1'000`.
  3. *Kleines Einmaleins (`1×1`) & Zehnereinmaleins* — **Selectable `1×1` rows (`2er`–`10er`)** with quick presets (*Alle*, *Kernreihen 2/5/10*, *Knacknüsse 6–9*) and tens multiples (`6 · 70`).
  4. *Division & Teilen mit Rest (`:`)* — Inverse division matching selected `1×1` rows, exact division, and two-box *Ergebnis + Rest* input.
  5. *Schweizer Geld: Noten, Münzen & Rückgeld* — Banknotes (`10–200 Fr.`) & coins, Franc/Rappen conversion, making change.
  6. *Grössen, Masse & Zeitspannen* — `mm`/`cm`/`m`/`km`, `g`/`kg`, `dl`/`l` conversions, analog clock reading, and elapsed time in minutes.
- **3 Optional Lehrplan 21 Topics (toggleable in Parent Controls):**
  7. *Formen, Körper & Symmetrie (`MA.2`)* — 3D solids (*Würfel, Quader, Pyramide, Zylinder, Kegel, Kugel*), mirror symmetry axes, dice mental geometry, isometric cube buildings.
  8. *Zahlenmauern & Zahlenfolgen (`MA.1.B`)* — Swiss number pyramids and arithmetic/geometric sequences.
  9. *Sachaufgaben & Säulendiagramme (`MA.3`)* — Everyday Swiss word problems and bar-chart reading/comparisons.

## Documentation

The user guide is served directly as responsive bilingual HTML from the app (linked via the **?** button in the header):

- [User Guide (English)](https://mathe-fuchs.cloud.run/help/en.html) (`public/help/en.html`) — How to practice, manage child profiles, configure tasks, and track progress.
- [Benutzerhandbuch (Deutsch / CH)](https://mathe-fuchs.cloud.run/help/de.html) (`public/help/de.html`) — Anleitung für Eltern und Kinder auf Deutsch.
- [AGENTS.md](AGENTS.md) — Repository guide and instructions for AI coding agents and contributors.

## Local Development

```bash
bun install
bun run dev
bun run screenshots   # Refresh bilingual screenshots in public/help/images/{de,en}/
```

Production build and local Express server (`PORT`, default `8080`):

```bash
bun run build
npm start
```

## Security Rules & Deployment

- Production URL: [https://mathe-fuchs.cloud.run](https://mathe-fuchs.cloud.run) (Google Cloud Run service `mathe-fuchs` in `us-east1`)
- Staging URL: [https://mathe-fuchs-stage.cloud.run](https://mathe-fuchs-stage.cloud.run) (Google Cloud Run service `mathe-fuchs-staging` in `us-east1`, for side-by-side PR testing before merging to production; shares Firestore database `mathe-fuchs-db` with production)
- Firestore schema blueprint: `firebase-blueprint.json`
- Firestore security rules: `firestore.rules` (release with `gcloud alpha firebase security-rules release`)
- Deployed to Google Cloud Run via `gcloud alpha run deploy`.
