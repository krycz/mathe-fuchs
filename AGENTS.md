# AGENTS.md

Instructions for AI coding agents and contributors working in **Mathe-Fuchs**.

## Project Overview

- **App:** Mathe-Fuchs (Swiss **Lehrplan 21** math practice PWA, React 19 + TypeScript + Vite + Tailwind CSS v4 + Firebase Auth/Firestore + Express static server).
- **Production URL:** `https://mathe-fuchs.cloud.run`
- **GCP / Firebase:** Project `mathe-fuchs-ch`, Firestore database `mathe-fuchs-db`, Cloud Run service `mathe-fuchs` (`us-east1`).

## Commands

```bash
bun install                    # Install dependencies
bun run dev                    # Start Vite dev server
bun run build                  # Type-check (tsc --noEmit) and build dist/
bun run screenshots            # Refresh bilingual docs screenshots via headless Chrome
npm start                      # Run Express production server (server.js, PORT default 8080)
npx eslint firestore.rules     # Lint Firestore security rules
```

## Repository Layout

- `src/App.tsx` — Auth state, Firestore listeners/transactions, guest-to-signed-in save handoff, retry banner, top-level state.
- `src/components/Header.tsx` — Sticky header, language toggle, child selector/add form, sync indicator, stars/streak badges.
- `src/components/PracticeView.tsx` — Exercise card, tactile keypad/choice/compare/quotient-remainder inputs, keyboard shortcuts, hints.
- `src/components/ParentPanel.tsx` — Per-child grade/difficulty/topic/times-table controls, child management, analytics charts, CSV/TSV export.
- `src/components/VisualAid.tsx` — Grade 1 & Grade 3 SVG/interactive visual aids (including the tappable 20-frame).
- `src/curricula/types.ts`, `src/curricula/registry.ts`, `src/curricula/math/` — Modular Lehrplan 21 curriculum registry (`math-g1`, `math-g3`).
- `src/dev/ScreenshotFixtureApp.tsx` — Dev-only deterministic mock-data fixture for screenshot capture (loaded only under `import.meta.env.DEV` with `?fixture=...`; tree-shaken out of production builds).
- `src/i18n.ts` — Complete `de` / `en` UI translations (`TRANSLATIONS`).
- `src/types.ts` — Shared TypeScript domain models, topic keys, defaults, and `VisualAid` union.
- `src/firebase.ts` — Firebase initialization, Google Sign-In helper, error reporting helper.
- `scripts/capture-screenshots.mjs` — Automated Playwright script that captures `docs/images/{de,en}/*.png` against `ScreenshotFixtureApp`.
- `server.js` — Express server serving `dist/` with long-cache `/assets` and `no-cache` SPA fallback.
- `firebase-blueprint.json`, `firestore.rules` — Firestore data schema documentation and owner-scoped security rules.
- `docs/USER_GUIDE.md`, `docs/USER_GUIDE.de.md` — End-user documentation (English & Swiss German).
- `docs/images/de/`, `docs/images/en/` — Generated bilingual UI screenshots embedded in the user guides and `README.md`.

## Mandatory Documentation Sync Rule

**Keep user documentation in sync with every user-facing change.**

Whenever you add, change, or remove any of the following, update **both** `docs/USER_GUIDE.md` and `docs/USER_GUIDE.de.md` in the **same change / PR**:
- Practice flows, input types, or keyboard shortcuts.
- Visual aids, hint behavior, scoring (stars/streaks), or praise messages.
- Child profile management (avatars, name limits, adding/renaming/deleting).
- Curricula, grades, topics (core or optional), difficulty levels, or times-table options.
- Parent Controls settings, analytics KPIs/charts/weak-spot thresholds, or CSV/TSV export columns.
- Authentication, guest/preview mode, sync status indicators, retry behavior, or offline/PWA tips.

Also update `README.md` whenever top-level features, supported grades/subjects, setup commands, or the production URL change.

### Screenshots & Visual Verification

1. Whenever UI layout, labels, visual aids, settings controls, or analytics change, run `bun run screenshots` to refresh `docs/images/de/` and `docs/images/en/`.
2. **Visually inspect every updated screenshot** — do not rely solely on script exit code `0`. Verify that each image still captures the intended UI region cleanly with no unintended clipping, overlap, missing visual aids, blank states, or drift from the surrounding text and captions in `docs/USER_GUIDE*.md` and `README.md`.
3. If a UI change moves sections, renames headings/selectors, or introduces a major new visual feature, update `src/dev/ScreenshotFixtureApp.tsx` and/or `scripts/capture-screenshots.mjs`, re-run `bun run screenshots`, and re-inspect the output.
4. Keep `src/dev/ScreenshotFixtureApp.tsx` strictly gated behind `import.meta.env.DEV` (dynamic import in `src/main.tsx`) so no mock/fixture code ever enters production builds.

Guidelines for editing `docs/USER_GUIDE*.md`:
- Write for **non-technical parents and children** — avoid internal file names, code identifiers, or Firestore/Cloud terminology.
- Use **standard CommonMark/GFM** (no GitHub-only HTML hacks) so the exact same files can be imported and rendered inside the app later.
- Keep section numbering and structure aligned between `docs/USER_GUIDE.md` and `docs/USER_GUIDE.de.md`.
- Match exact UI labels from `src/i18n.ts` and `src/curricula/math/`.

## Localization & Swiss Curriculum Conventions

- Maintain **100% `de` and `en` parity** in `src/i18n.ts` and every curriculum module under `src/curricula/`.
- Use **Swiss Standard German (`de-CH`)**:
  - Use `ss` instead of `ß` (e.g., `Grössen`, `Hohlmasse`, `muss`, `schliesst`).
  - Use the Swiss apostrophe thousands separator (`1'000`) via `formatChNumber` in `src/curricula/types.ts`.
  - Use Swiss currency notation (`Fr.` / `Rp.`).
- Add new grades or subjects as `CurriculumModule` implementations under `src/curricula/` registered in `src/curricula/registry.ts` rather than hardcoding grade-specific branches across UI components.

## Data Model, Security Rules & Backwards Compatibility

- Keep `src/types.ts`, `src/App.tsx`, `firebase-blueprint.json`, and `firestore.rules` in sync whenever Firestore document fields, enums, or bounds change.
- Preserve backwards compatibility with legacy Grade 1 child documents (`settings` mirror via `syncLegacyG1Settings`, plus optional `subject`, `grade`, and `moduleSettings`).
- Keep all Firestore reads/writes strictly owner-scoped (`request.auth.uid == resource.data.ownerId`), keep `/attempts/{attemptId}` immutable on update, and validate rules with `npx eslint firestore.rules` before releasing.
- Reserve the `default-${uid}` child ID pattern for first-time account seeding inside a transaction.

## UX & Safety Invariants

- **Mobile-first:** Layouts must stay clean and non-overlapping down to `320px` width (including `Header.tsx` and keypad grids).
- **Grade lock:** Grade/curriculum changes belong strictly inside `ParentPanel.tsx` so children cannot accidentally change grades during practice.
- **Export sanitization:** Preserve `sanitizeExportCell` in `src/components/ParentPanel.tsx` to prevent spreadsheet formula injection in CSV/TSV exports.
- **Config hygiene:** Do not commit secrets or unintentionally modify `firebase-applet-config.json` or `.firebaserc`.

## Definition of Done

Before finishing a task, verify:
1. `bun run build` succeeds with zero TypeScript or Vite errors.
2. `npx eslint firestore.rules` passes (if `firestore.rules` was touched).
3. `docs/USER_GUIDE.md` and `docs/USER_GUIDE.de.md` (and `README.md` if applicable) are updated to match any user-facing changes.
4. When UI changed: `bun run screenshots` was run, every affected screenshot under `docs/images/{de,en}/` was visually inspected to confirm it still captures the intended content cleanly, and `ScreenshotFixtureApp` remains excluded from `dist/`.
