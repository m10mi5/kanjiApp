# Copilot Instructions

## Project overview

This is a mobile-first web app for practicing how to write kanji radicals by hand on touch screens. It has three modes: **Script** (flashcard learning), **Draw** (finger drawing with in-browser shape recognition), and **Improvement Needed** (persistent review list for difficult radicals). V1 covers radicals only — no full kanji, vocabulary, words, or sentences.

## Tech stack

- Vite + React 19 + TypeScript (strict mode)
- Plain CSS (no CSS-in-JS, no Tailwind)
- Vitest 3 + Testing Library (React + jest-dom)
- Static hosting target: GitHub Pages
- Node 20 in CI

---

## Keeping the project spec up to date

`PROJECT_SPEC.md` is the single source of truth for this project's architecture, data structures, components, state, recognition algorithm, and test suite.

**After every change that modifies any of the following, update `PROJECT_SPEC.md` before finishing:**

- File structure (new or removed files)
- TypeScript interfaces or types (`Radical`, `Deck`, `ImprovementPayload`, `Point`, `Stroke`, `DrawPhase`, etc.)
- Data arrays (`radicals`, `decks`, or any new deck/data source)
- Recognition algorithm parameters (tolerance, thresholds, subsample counts, scoring formula)
- Component hierarchy or props (`App`, `Header`, `RadicalCard`, `DrawingCanvas`, screen components, or any new component)
- Custom hooks or their return values (`useImprovementNeeded`, `useScriptMode`, `useDrawMode`)
- State variables, derived values, or localStorage schema
- UI screens, buttons, gestures, or navigation flow
- Test groups, test counts, or test assertions
- npm scripts or CI/CD pipeline changes
- New design decisions worth documenting

Keep the spec accurate and self-contained — a developer reading only `PROJECT_SPEC.md` should be able to understand the entire codebase.

---

## Running tests after every change

**After every code change, run the full CI suite before finishing:**

```bash
npm run ci
```

This runs `tsc --noEmit` (type check) followed by `vitest run` (test suite). Both must pass before the task is considered complete.

- If the type check fails, fix the type errors before finishing.
- If any test fails, fix it as part of the same task — do not leave the suite in a failing state.
- **Any change to logic, data, or behaviour must include corresponding test additions or updates.** Do not ship logic changes without test coverage.
- If new behaviour is added, add tests for it. If existing behaviour changes, update the tests that cover it. If behaviour is removed, delete the tests for it.

---

## Code conventions

- **Routing**: State-based routing in `App.tsx` via a `Screen` union type. No router library. Do not add react-router.
- **Styling**: Plain CSS files co-located with components/screens. Use CSS custom properties from `index.css`. Mobile-first, minimum 44px tap targets.
- **State**: Client-side only with React hooks. No backend, no external state library. localStorage for persistence with versioned payloads.
- **Tests**: All tests live in `src/__tests__/`. Unit tests for utilities and recognition modules. Component/integration tests for screens. Use `@testing-library/react` and `@testing-library/user-event`.
- **Imports**: Use relative paths. No path aliases configured.
- **Data IDs**: Radical IDs are stable and deterministic (`radical-001`, `radical-002`, etc.). Do not change existing IDs.
- **Recognition**: All in-browser, no server, no paid API. OffscreenCanvas for template rendering with a jsdom fallback for tests.
- **Gestures**: Implemented from raw pointer events. No gesture library.
- **Pronunciation**: Web Speech Synthesis API with `lang: "ja-JP"`.

---

## Key architectural decisions

- **No react-router** — Hash/state-based routing works natively on GitHub Pages without 404.html workarounds.
- **Coverage-based scoring over Chamfer distance** — The recognition engine uses tolerance-based coverage (precision + recall) instead of average nearest-neighbor distance because thin user strokes need to match against glyph outlines without thickness penalties.
- **Edge extraction for templates** — Template point clouds are extracted as edge pixels only (dark pixels with a light neighbor), not all filled pixels, to produce thin outlines comparable to user strokes.
- **Log-ratio aspect penalty** — Aspect ratio comparison uses logarithmic ratios for scale-independent, symmetric comparison of bounding box shapes.
- **V1 scope boundary** — Radicals only. No full kanji, vocabulary, SRS scheduling, or user accounts.
