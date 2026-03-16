# PROJECT_SPEC.md — Kanji Radicals App

> Single source of truth. Update this file whenever architecture, data, components, state, recognition, or tests change.

---

## Architecture Overview

Mobile-first single-page React 19 + TypeScript + Vite app for practicing kanji radical writing. Three modes: Script (flashcards), Draw (finger drawing + recognition), Improvement Needed (persistent review). Deployed to GitHub Pages.

---

## File Structure

```
kanjiApp/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts                    # base: '/kanjiApp/' for GitHub Pages
├── vitest.config.ts                  # jsdom, globals, setup file
├── vitest.setup.ts                   # @testing-library/jest-dom/vitest
├── .gitignore
├── .github/
│   ├── copilot-instructions.md       # Copilot coding guidelines
│   └── workflows/
│       └── deploy.yml                # CI/CD: Node 20, npm ci → ci → build → deploy
├── PROJECT_SPEC.md                   # This file
└── src/
    ├── main.tsx                      # Entry point — createRoot + StrictMode
    ├── App.tsx                       # Root component, state-based screen routing
    ├── index.css                     # Global reset, CSS custom properties, .btn system
    ├── vite-env.d.ts                 # Vite type references
    │
    ├── data/
    │   ├── types.ts                  # Radical, Deck, ImprovementPayload interfaces
    │   ├── radicals.ts               # 50 seed radicals + getRadicalById, getRadicalsByIds
    │   └── decks.ts                  # Deck definitions + getDeckById
    │
    ├── hooks/
    │   ├── useImprovementNeeded.ts   # localStorage CRUD (versioned payload)
    │   ├── useScriptMode.ts          # Flashcard deck/index/details/shuffle state
    │   └── useDrawMode.ts            # Drawing mode: strokes, score, phase state
    │
    ├── recognition/
    │   ├── types.ts                  # Point { x, y }, Stroke = Point[]
    │   ├── normalize.ts              # getCentroid, getBoundingBox, normalizePoints, resamplePoints
    │   ├── template.ts               # OffscreenCanvas rendering → edge extraction → point cloud cache
    │   ├── score.ts                  # coverageScore, chamferDistance, computeScore, strokeCountPenalty, PASS_THRESHOLD
    │   ├── safeguards.ts             # filterTinyStrokes, hasMinimumInk, aspectRatioPenalty, flattenStrokes
    │   └── index.ts                  # Barrel exports
    │
    ├── utils/
    │   └── shuffle.ts                # Fisher-Yates shuffle (immutable)
    │
    ├── components/
    │   ├── Header.tsx / .css         # Sticky header with back button + title + optional right action
    │   ├── RadicalCard.tsx / .css    # Radical display: character, meaning, strokes, badge, details
    │   └── DrawingCanvas.tsx / .css  # <canvas> with pointer events, ink-brush taper rendering, toggleable guide overlay
    │
    ├── screens/
    │   ├── HomeScreen.tsx / .css     # Three mode buttons (Script, Draw, Improvement Needed) + badge
    │   ├── ScriptScreen.tsx / .css   # Deck chooser → card view with gestures + controls
    │   ├── DrawScreen.tsx / .css     # Target radical + canvas + check flow + score feedback
    │   └── ImprovementScreen.tsx / .css  # Marked radicals list + remove + clear + practice
    │
    └── __tests__/
        ├── shuffle.test.ts           # 5 tests
        ├── normalize.test.ts         # 12 tests
        ├── score.test.ts             # 16 tests
        ├── safeguards.test.ts        # 9 tests
        ├── HomeScreen.test.tsx       # 4 tests
        ├── ScriptScreen.test.tsx     # 4 tests
        ├── DrawScreen.test.tsx       # 6 tests
        └── ImprovementScreen.test.tsx # 5 tests
```

---

## Data Structures

### Radical
```ts
interface Radical {
  id: string;          // "radical-001" through "radical-050" — stable, deterministic
  character: string;   // The radical character, e.g. "一"
  meaning: string;     // English meaning, e.g. "one"
  reading: string;     // Romanized Japanese reading, e.g. "ichi"
  strokeCount: number; // Stroke count, e.g. 1
  mnemonic?: string;   // Optional learning aid text
  category?: string;   // Optional group: "numbers", "strokes", "people", "body", "nature", "objects", "size", "action", "colors", "animals", "position"
}
```

### Deck
```ts
interface Deck {
  id: string;           // "deck-radicals"
  name: string;         // "Radicals"
  description: string;  // "All 50 basic kanji radicals"
  radicalIds: string[]; // References into radicals array
}
```

### ImprovementPayload (localStorage)
```ts
interface ImprovementPayload {
  version: number;      // Currently 1
  radicalIds: string[]; // Array of radical IDs marked for review
}
```
- Key: `kanjiApp_improvementNeeded`
- Version migration: if parsed payload has wrong version or shape, resets to empty

### Recognition types
```ts
interface Point { x: number; y: number }
type Stroke = Point[]
```

### DrawPhase
```ts
type DrawPhase = 'drawing' | 'checked'
```

---

## Seed Data

**50 radicals** in `src/data/radicals.ts`, IDs `radical-001` to `radical-050`:

一 丨 丶 丿 乙 亅 二 人 力 刀 十 又 口 土 大 女 子 小 山 川 工 弓 心 手 日 月 木 水 火 王 犬 中 田 目 石 立 白 皮 竹 糸 耳 虫 足 車 貝 金 雨 食 馬 魚

Categories: numbers, strokes, people, body, nature, objects, size, action, colors, animals, position

**1 deck**: "Radicals" — all 50 radical IDs

---

## State Management

All client-side via React hooks. No external state library.

### `useImprovementNeeded` → localStorage
| Return | Type | Description |
|--------|------|-------------|
| `radicalIds` | `string[]` | Currently marked radical IDs |
| `addRadical(id)` | `(string) => void` | Add to list (idempotent) |
| `removeRadical(id)` | `(string) => void` | Remove from list |
| `toggleRadical(id)` | `(string) => void` | Add if absent, remove if present |
| `clearAll()` | `() => void` | Clear entire list |
| `isMarked(id)` | `(string) => boolean` | Check if ID is in list |

### `useScriptMode` → in-memory
| Return | Type | Description |
|--------|------|-------------|
| `deckId` | `string \| null` | Selected deck ID, null = deck chooser |
| `currentIndex` | `number` | Current card index |
| `showDetails` | `boolean` | Whether mnemonic/category is visible |
| `cardOrder` | `string[]` | Current radical ID order (may be shuffled) |
| `cards` | `Radical[]` | Resolved radical objects in current order |
| `currentCard` | `Radical \| null` | Current card or null |
| `selectDeck(id)` | | Select a deck and start from card 0 |
| `next()` / `prev()` | | Navigate cards |
| `restart()` | | Reset to original deck order, index 0 |
| `shuffleCards()` | | Fisher-Yates shuffle, index 0 |
| `backToStart()` | | Index 0, keep current order |
| `toggleDetails()` | | Toggle detail visibility |
| `leaveDeck()` | | Return to deck chooser |

### `useDrawMode(radicals)` → in-memory
| Return | Type | Description |
|--------|------|-------------|
| `currentIndex` | `number` | Index into provided radicals array |
| `currentRadical` | `Radical \| null` | Current target radical |
| `strokes` | `Stroke[]` | Accumulated user strokes |
| `score` | `number \| null` | Score after check, null during drawing |
| `phase` | `DrawPhase` | `'drawing'` or `'checked'` |
| `passed` | `boolean` | Whether score ≥ PASS_THRESHOLD |
| `addStroke(stroke)` | | Append a completed stroke |
| `clearCanvas()` | | Reset strokes, score, phase |
| `undoStroke()` | | Remove last stroke |
| `checkDrawing()` | `() => number \| null` | Run recognition, return score |
| `nextRadical()` | | Advance to next radical, clear canvas |
| `resetDraw()` | | Reset to first radical |
| `totalRadicals` | `number` | Length of radicals array |

---

## Screen Routing

`App.tsx` uses a `Screen` union type and `useState<Screen>`:

```ts
type Screen = 'home' | 'script' | 'draw' | 'improvement' | 'draw-improvement'
```

| Screen | Component | Purpose |
|--------|-----------|---------|
| `home` | `HomeScreen` | Mode selection, improvement badge |
| `script` | `ScriptScreen` | Flashcard learning with gestures |
| `draw` | `DrawScreen` | Drawing practice with all 50 radicals |
| `improvement` | `ImprovementScreen` | Review marked radicals |
| `draw-improvement` | `DrawScreen` (custom radicals) | Draw practice with only marked radicals |

---

## Screens & Interactions

### Home Screen
- Three large buttons: Script, Draw, Improvement Needed
- Improvement Needed button shows badge with count (if > 0)
- Each button navigates to the corresponding screen

### Script Mode
1. **Deck chooser** — list of decks, tap to select (currently 1 deck: "Radicals")
2. **Card view** — gesture-driven navigation:
   - Card area divided into 3 zones: left 25%, middle 50%, right 25%
   - **Tap left zone**: previous card
   - **Tap right zone**: next card
   - **Tap middle**: play pronunciation via Speech Synthesis API (`ja-JP`, rate 0.8)
   - **Long press middle (≥500ms)**: toggle detail visibility (mnemonic + category)
   - **Double tap middle (<300ms)**: toggle improvement-needed flag
   - **Swipe left (>50px)**: next card
   - **Swipe right (>50px)**: previous card
3. **Controls bar**: ⏮ Start, ↺ Restart, 🔀 Shuffle
4. **Progress**: "Card X of Y"
5. **Back**: returns to deck chooser; from deck chooser, returns to home

### Draw Mode
1. **Top bar**: progress ("X/Y") + romaji reading + English meaning + hint slider toggle. No kanji character shown above the card.
2. **Drawing canvas**: `<canvas>` filling remaining viewport height, pointer events, toggleable guide character overlay (30% opacity) + dashed grid lines, ink-brush taper rendering (thick start → thin end). Canvas uses `setPointerCapture` so strokes can extend outside the canvas boundary.
3. **Ink-brush strokes**: Each stroke segment tapers from 6px at the start to 1.5px at the end, like a real brush pen. After check, ink color changes to green (pass) or red (fail).
4. **Hint toggle**: CSS slider toggle controls visibility of the guide character and grid lines
5. **Canvas gestures**: Single tap plays pronunciation via Speech Synthesis API (`ja-JP`). Double tap (<300ms) adds radical to improvement list.
6. **Drawing phase controls**: Clear (disabled if empty), Undo (disabled if empty), Check (disabled if empty)
7. **After Check**: canvas area flashes green/red, ink color changes to green/red, score shown as small badge in bottom-right corner. Controls show "Pass" or "No Pass" label.
8. **Checked phase controls**: Pass/No-Pass label + Try Again, Next → (or Done ✓ on last radical)
9. **Auto-improvement**: if score < 60 (PASS_THRESHOLD), radical is auto-added to improvement list
10. **No scrolling**: Draw screen uses `height: 100dvh` with `overflow: hidden` — everything fits in the viewport
11. **Back**: returns to home (or to improvement screen for draw-improvement)

### Improvement Needed
- **Non-empty state**: count header, practice button (✏️ Practice in Draw), radical list with remove buttons, Clear All button (two-step confirmation: first click → "Confirm Clear")
- **Empty state**: explanation icon + text: "Add radicals here by: Double-tapping a card in Script mode / Getting a low score in Draw mode"
- **Back**: returns to home

---

## Recognition Algorithm

### Pipeline
1. **Safeguards**: Filter tiny strokes (<3 points or <5px length) via `filterTinyStrokes`. Reject if total points < 10 via `hasMinimumInk`.
2. **User point cloud**: Flatten filtered strokes → `normalizePoints` (translate centroid to origin, scale largest dimension to 1.0)
3. **Template point cloud**: Render character to `OffscreenCanvas` (128×128, 80% font size, CJK font stack) → extract **edge pixels only** (dark pixels with ≥1 light 4-connected neighbor) → normalize → cache per character
4. **Subsample**: Both clouds reduced to max **300** points via uniform-step subsampling
5. **Coverage scoring** (`coverageScore`): Tolerance-based precision + recall with default tolerance **0.10** (10% of character size)
   - **Precision** (weight 0.6): fraction of user points within tolerance of any template point
   - **Recall** (weight 0.4): fraction of template points within tolerance of any user point
   - Result: `precision × 0.6 + recall × 0.4` → value in [0, 1]
6. **Aspect ratio penalty** (`aspectRatioPenalty`): Log-ratio comparison of bounding box shapes
   - No penalty if log-ratio diff < 1.0 (~2.7× difference)
   - Linear penalty down to 0.6 at log-ratio diff > 3.0 (~20× difference)
7. **Stroke count penalty** (`strokeCountPenalty`): Compares user stroke count to `radical.strokeCount`
   - Each stroke off reduces multiplier by 0.15 (1 off = 0.85, 2 off = 0.70, etc.)
   - Minimum multiplier: 0.4
8. **Final score**: `round(coverage × 100 × arPenalty × scPenalty)`, clamped to [0, 100]
9. **Pass/fail**: `PASS_THRESHOLD = 65`

### Constants
| Constant | Value | Location |
|----------|-------|----------|
| `PASS_THRESHOLD` | 65 | `score.ts` |
| `TEMPLATE_SIZE` | 128 | `template.ts` |
| Max subsample | 300 | `score.ts` |
| Coverage tolerance | 0.10 | `score.ts` |
| Stroke count penalty | 0.15/stroke, min 0.4 | `score.ts` |
| Ink max stroke width | 6px | `DrawingCanvas.tsx` |
| Ink min stroke width | 1.5px | `DrawingCanvas.tsx` |
| Min stroke points | 3 | `safeguards.ts` |
| Min stroke length | 5px | `safeguards.ts` |
| Min total ink | 10 points | `safeguards.ts` |
| AR no-penalty zone | <0.5 log-diff | `safeguards.ts` |
| AR max penalty | 0.5 at >2.0 log-diff | `safeguards.ts` |

### Test environment fallback
When `OffscreenCanvas` is unavailable (jsdom), `template.ts` generates deterministic geometric point patterns per character (cross/diagonal based on character code).

---

## Component Tree

```
App
├── HomeScreen
│   └── (3 mode buttons)
├── ScriptScreen
│   ├── Header (onBack → leaveDeck or goHome)
│   ├── [Deck chooser] — deck buttons
│   └── [Card view]
│       ├── RadicalCard (radical, showDetails, isMarked)
│       └── Controls (Start, Restart, Shuffle)
├── DrawScreen
│   ├── Header (onBack → goHome or goImprovement)
│   ├── Top bar (progress + reading/meaning + hint slider)
│   ├── DrawingCanvas (strokes, onStrokeComplete, onTap, disabled, guideCharacter, showGuide, inkColor)
│   ├── [Score badge] (bottom-right corner, small)
│   ├── [Flash animation] (green/red on canvas area + ink recolor)
│   └── Controls (Clear, Undo, Check / Pass•No-Pass + Try Again, Next, Done)
└── ImprovementScreen
    ├── Header (onBack → goHome, rightAction → Clear All)
    ├── [Empty state] — explanation text
    └── [List state]
        ├── Count + Practice button
        └── Radical list items (character, meaning, Remove button)
```

### Component Props

| Component | Key Props |
|-----------|-----------|
| `Header` | `title: string`, `onBack?: () => void`, `rightAction?: ReactNode` |
| `RadicalCard` | `radical: Radical`, `showDetails: boolean`, `isMarked: boolean` |
| `DrawingCanvas` | `strokes: Stroke[]`, `onStrokeComplete: (Stroke) => void`, `onTap?: () => void`, `disabled?: boolean`, `guideCharacter?: string`, `showGuide?: boolean`, `inkColor?: string` |
| `HomeScreen` | `onNavigate: (screen: string) => void`, `improvementCount: number` |
| `ScriptScreen` | `onBack: () => void`, `isMarked: (id) => boolean`, `toggleMarked: (id) => void` |
| `DrawScreen` | `onBack: () => void`, `addImprovement: (id) => void`, `customRadicals?: Radical[]` |
| `ImprovementScreen` | `onBack, radicalIds, removeRadical, clearAll, onPracticeScript?, onPracticeDraw?` |

---

## CSS Architecture

- **Global**: `src/index.css` — reset, CSS custom properties, `.btn` system (primary, secondary, danger, small)
- **Co-located**: Each component/screen has a `.css` file imported directly
- **Custom properties**: `--color-bg`, `--color-surface`, `--color-primary`, `--color-success`, `--color-warning`, `--color-danger`, `--color-text`, `--color-text-secondary`, `--color-text-tertiary`, `--color-border`, plus `-bg` variants for feedback panels
- **Tap targets**: All interactive elements ≥ 44px min-height/min-width
- **Touch handling**: `touch-action: pan-y` on card area, `touch-action: none` on drawing canvas

---

## npm Scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `dev` | `vite` | Development server |
| `build` | `npm run typecheck && vite build` | Type check + production build |
| `preview` | `vite preview` | Preview production build |
| `test` | `vitest run` | Run test suite |
| `typecheck` | `tsc --noEmit` | TypeScript type checking |
| `ci` | `npm run typecheck && npm run test` | Full CI pipeline |

---

## CI/CD

**GitHub Actions** (`.github/workflows/deploy.yml`):
- Trigger: push to `main`
- Runner: `ubuntu-latest`
- Node: 20 with npm cache
- Steps: `npm ci` → `npm run ci` → `npm run build` → configure-pages → upload `dist/` → deploy-pages

---

## Test Suite

**8 test files, 61 tests total. All must pass.**

### Unit Tests

| File | Tests | Covers |
|------|-------|--------|
| `shuffle.test.ts` | 5 | Same elements preserved, no mutation, empty array, single element, statistical randomness |
| `normalize.test.ts` | 12 | `getCentroid` (empty, single, multi), `getBoundingBox` (empty, computed), `normalizePoints` (empty, centering, scaling, all-same-points), `resamplePoints` (empty, n-points, n=1) |
| `score.test.ts` | 16 | `chamferDistance` (identical=0, different>0, symmetric), `coverageScore` (identical=1, overlapping>0.7, disjoint=0, empty=0), `computeScore` (empty=0, insufficient=0, valid range, threshold defined, with expectedStrokeCount), `strokeCountPenalty` (exact match=1, off-by-1=0.9, large diff=0.5, linear) |
| `safeguards.test.ts` | 9 | `filterTinyStrokes` (removes short, keeps long, empty), `hasMinimumInk` (below/above threshold), `aspectRatioPenalty` (same=1, similar~1, extreme<1, zero-dims) |

### Integration Tests

| File | Tests | Covers |
|------|-------|--------|
| `HomeScreen.test.tsx` | 4 | Three mode buttons render, navigation to Script, Draw, and Improvement |
| `ScriptScreen.test.tsx` | 4 | Deck chooser shown, cards after selection, back navigation, controls visible |
| `DrawScreen.test.tsx` | 6 | Reading/meaning display (no kanji), canvas present, controls present, disabled when empty, back navigation, hint slider toggle |
| `ImprovementScreen.test.tsx` | 5 | Empty state + explanation, back navigation, localStorage persistence across remount, remove radical, clear all with confirmation |

---

## Known Limitations (V1)

1. Radicals only — no full kanji, vocabulary, words, or sentences
2. Recognition accuracy depends on CJK font availability on device; test env uses geometric fallbacks
3. No SRS scheduling — improvement list is a simple set, not spaced repetition
4. No user accounts — localStorage only, single device
5. Speech synthesis availability varies by browser/device
6. Recognition parameters may need further tuning with real-world testing

---

## Next-Step Enhancements

- Spaced repetition algorithm for improvement list
- Additional decks (JLPT levels, frequency groups)
- Full kanji support (radicals → kanji compounds → vocabulary)
- Stroke order validation
- PWA with offline support (service worker)
- Web font loading for reliable template rendering across devices
- Export/import progress data
- Dark mode
