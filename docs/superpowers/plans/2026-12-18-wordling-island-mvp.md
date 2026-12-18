# Wordling Island MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build **Wordling Island**, a 100% English-immersion, offline-first, cross-age (Tier 1–3) vocabulary and grammar learning game for kids, playable on Android, iPhone, and iPad in locked landscape with zero Chinese anywhere.

**Architecture:** Single-codebase React 19 + TypeScript + Vite + Tailwind CSS v4 web app wrapped by Capacitor for native Android (APK/AAB) and iOS/iPadOS (Universal IPA `TARGETED_DEVICE_FAMILY=1,2`) packaging. State lives in pure TypeScript `useReducer` + `localStorage` (`schemaVersion: 1`), curriculum is structured TypeScript data (`60` words across 2 islands), audio uses bundled `.m4a` clips + Web Audio procedural SFX + `window.speechSynthesis` fallback, and responsive landscape rendering uses a bleeding scenic backdrop with a 3-breakpoint `SafePlayStage`.

**Tech Stack:** React 19, TypeScript 5, Vite 6, Tailwind CSS v4, Vitest, `@testing-library/react`, `@capacitor/core`, `@capacitor/screen-orientation`, `@capacitor/android`, `@capacitor/ios`.

## Global Constraints

- **100% English Immersion (Zero-Chinese Guard):** Zero Chinese characters (`[\u4e00-\u9fff]`) in any UI string, curriculum file, error state, settings modal, or audio script. Enforced by automated test.
- **Zero-Text Onboarding & Zero-Punishment Errors:** New interactions show `AnimatedHandHint` (3s) and 4s idle prompts; no red `X`, no countdown timers, no life loss; wrong answers trigger humorous animation + gentle spoken restatement.
- **100% Free & Offline-First:** No IAP, no ads, no analytics/tracking SDKs, no account login; all progress persists locally in `localStorage`.
- **Locked Landscape & Tri-Platform Responsive Layout:** `compact` (`< 600px` shortest side, `>= 56px` touch targets), `medium` (`600-839px`), `expanded` (`>= 840px` / iPad `4:3`, `>= 72px` drag targets, multi-touch + Apple Pencil via Pointer Events).
- **Touch Safety CSS:** `touch-action: none`, `user-select: none`, `-webkit-touch-callout: none`, `overscroll-behavior: none`.
- **Curriculum Scope (Phase 1 MVP):** Island 1 (`fruit-meadow`, 30 words) + Island 2 (`cozy-home`, 30 words, unlocks at `12` Stars or via Parent Gate `Unlock All`); 3 mini-games (`Feed the Monster`, `Word Train`, `Phonics Bubble Pop`) + `Treehouse` + `Word Sticker Book` + `Parent Gate`.

---

## File Structure Map

```text
package.json
vite.config.ts
index.html
capacitor.config.ts
public/
├── manifest.webmanifest
└── audio/en/*.m4a
tool/
└── generate-audio.mjs
src/
├── main.tsx
├── App.tsx
├── test/setup.ts
├── core/
│   ├── theme/storybook.css
│   ├── layout/SafePlayStage.tsx
│   ├── audio/sfxEngine.ts
│   ├── audio/voiceEngine.ts
│   └── storage/progressStore.ts
├── curriculum/
│   ├── types.ts
│   ├── data/fruitMeadow.ts
│   ├── data/cozyHome.ts
│   ├── curriculumRepository.ts
│   ├── leitnerScheduler.ts
│   └── wordTrainValidator.ts
├── state/
│   ├── progressReducer.ts
│   └── GameContext.tsx
├── shared/
│   ├── art/WordIllustration.tsx
│   ├── hooks/usePointerDrag.ts
│   └── components/
│       ├── AnimatedHandHint.tsx
│       ├── StorybookButton.tsx
│       ├── StarBurstOverlay.tsx
│       └── WarmIntroCard.tsx
└── features/
    ├── homeMap/HomeMapScreen.tsx
    ├── parentGate/ParentGateModal.tsx
    ├── stickerBook/StickerBookScreen.tsx
    ├── treehouse/
    │   ├── treehouseLogic.ts
    │   └── TreehouseScreen.tsx
    └── games/
        ├── feedMonster/
        │   ├── feedMonsterLogic.ts
        │   └── FeedMonsterGame.tsx
        ├── wordTrain/
        │   ├── LiveSentenceStage.tsx
        │   └── WordTrainGame.tsx
        └── bubblePop/
            ├── bubblePopLogic.ts
            └── BubblePopGame.tsx
```

---

### Task 1: Project Scaffolding, Touch-Safe CSS & `SafePlayStage`

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `public/manifest.webmanifest`
- Create: `src/test/setup.ts`
- Create: `src/core/theme/storybook.css`
- Create: `src/core/layout/SafePlayStage.tsx`
- Create: `src/App.tsx`
- Create: `src/main.tsx`
- Test: `src/core/layout/__tests__/SafePlayStage.test.tsx`

**Interfaces:**
- Produces: `DeviceClass` (`'compact' | 'medium' | 'expanded'`), `classifyDevice(width: number, height: number): DeviceClass`, `useDeviceClass(): DeviceClass`, `SafePlayStage({ backdrop, children }: { backdrop?: ReactNode; children: ReactNode })`.

- [ ] **Step 1: Initialize `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `public/manifest.webmanifest`, and `src/test/setup.ts`**

Create `package.json`:
```json
{
  "name": "wordling-island",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@capacitor/core": "^7.0.0",
    "@capacitor/screen-orientation": "^7.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.0.0",
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.2.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.4",
    "jsdom": "^26.0.0",
    "tailwindcss": "^4.0.0",
    "typescript": "^5.7.3",
    "vite": "^6.1.0",
    "vitest": "^3.0.5"
  }
}
```

Create `tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true
  },
  "include": ["src"]
}
```

Create `vite.config.ts`:
```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
});
```

Create `index.html`:
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="Wordling Island" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <title>Wordling Island</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

Create `public/manifest.webmanifest`:
```json
{
  "name": "Wordling Island",
  "short_name": "Wordling",
  "start_url": "/",
  "display": "fullscreen",
  "orientation": "landscape",
  "background_color": "#FFF9EC",
  "theme_color": "#7EC8E3"
}
```

Create `src/test/setup.ts`:
```ts
import '@testing-library/jest-dom/vitest';
```

Run `pnpm install` to install dependencies.

- [ ] **Step 2: Write the failing test for `SafePlayStage` and `classifyDevice`**

Create `src/core/layout/__tests__/SafePlayStage.test.tsx`:
```tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SafePlayStage, classifyDevice } from '../SafePlayStage';

describe('classifyDevice', () => {
  it('classifies Android and iPhone landscape viewports as compact', () => {
    expect(classifyDevice(844, 390)).toBe('compact');
    expect(classifyDevice(852, 393)).toBe('compact');
  });

  it('classifies mid-size tablets as medium and iPad 4:3 as expanded', () => {
    expect(classifyDevice(1024, 650)).toBe('medium');
    expect(classifyDevice(1180, 840)).toBe('expanded');
    expect(classifyDevice(1024, 768)).toBe('medium');
    expect(classifyDevice(1366, 1024)).toBe('expanded');
  });
});

describe('SafePlayStage', () => {
  it('shows icon-only rotate prompt when viewport is portrait', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 844 });
    render(
      <SafePlayStage>
        <button type="button">Play</button>
      </SafePlayStage>
    );
    expect(screen.getByTestId('portrait-rotate-hint')).toBeInTheDocument();
  });

  it('renders play stage in landscape without portrait prompt', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 844 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 390 });
    render(
      <SafePlayStage>
        <button type="button">Play</button>
      </SafePlayStage>
    );
    expect(screen.queryByTestId('portrait-rotate-hint')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `pnpm test src/core/layout/__tests__/SafePlayStage.test.tsx`
Expected: FAIL (`Cannot find module '../SafePlayStage'`).

- [ ] **Step 4: Write `src/core/theme/storybook.css`, `src/core/layout/SafePlayStage.tsx`, `src/App.tsx`, and `src/main.tsx`**

Create `src/core/theme/storybook.css`:
```css
@import "tailwindcss";

:root {
  --bg-cream: #fff9ec;
  --sky-soft: #bde6f9;
  --meadow-mint: #b7e4c7;
  --sunny-gold: #ffd166;
  --coral-soft: #ff8a7a;
  --plum-ink: #382c4e;
  --card-white: #ffffff;
}

* {
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
  -webkit-touch-callout: none;
  user-select: none;
}

html,
body,
#root {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  overscroll-behavior: none;
  touch-action: none;
  background-color: var(--bg-cream);
  color: var(--plum-ink);
  font-family: "Nunito", "Quicksand", "SF Pro Rounded", "Arial Rounded MT Bold", system-ui, sans-serif;
}

@keyframes gentle-bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}

@keyframes hand-guide {
  0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.95; }
  50% { transform: translate(18px, -12px) scale(0.92); opacity: 1; }
}

.animate-gentle-bounce {
  animation: gentle-bounce 2.2s ease-in-out infinite;
}

.animate-hand-guide {
  animation: hand-guide 1.4s ease-in-out infinite;
}
```

Create `src/core/layout/SafePlayStage.tsx`:
```tsx
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type DeviceClass = 'compact' | 'medium' | 'expanded';

export function classifyDevice(width: number, height: number): DeviceClass {
  const shortestSide = Math.min(width, height);
  if (shortestSide < 600) return 'compact';
  if (shortestSide < 840) return 'medium';
  return 'expanded';
}

interface StageMetrics {
  deviceClass: DeviceClass;
  isPortrait: boolean;
  width: number;
  height: number;
}

const StageContext = createContext<StageMetrics>({
  deviceClass: 'compact',
  isPortrait: false,
  width: 844,
  height: 390,
});

export function useDeviceClass(): DeviceClass {
  return useContext(StageContext).deviceClass;
}

export function SafePlayStage({
  backdrop,
  children,
}: {
  backdrop?: ReactNode;
  children: ReactNode;
}) {
  const [size, setSize] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 844,
    height: typeof window !== 'undefined' ? window.innerHeight : 390,
  }));

  useEffect(() => {
    const onResize = () => {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const deviceClass = classifyDevice(size.width, size.height);
  const isPortrait = size.height > size.width;

  return (
    <StageContext.Provider value={{ deviceClass, isPortrait, ...size }}>
      <div
        data-device-class={deviceClass}
        className="relative w-screen h-screen overflow-hidden select-none"
      >
        {/* Bleeding scenic backdrop */}
        <div className="absolute inset-0 pointer-events-none">
          {backdrop ?? (
            <div className="w-full h-full bg-gradient-to-b from-[#BDE6F9] via-[#E6F7FF] to-[#C8F0C4]" />
          )}
        </div>

        {/* Safe interactive stage */}
        <div
          className="relative z-10 w-full h-full flex flex-col items-center justify-center"
          style={{
            paddingTop: 'max(env(safe-area-inset-top, 0px), 10px)',
            paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 10px)',
            paddingLeft: 'max(env(safe-area-inset-left, 0px), 14px)',
            paddingRight: 'max(env(safe-area-inset-right, 0px), 14px)',
          }}
        >
          <div className="w-full h-full max-w-[1200px] flex flex-col">{children}</div>
        </div>

        {/* Icon-only portrait rotation overlay (zero text) */}
        {isPortrait && (
          <div
            data-testid="portrait-rotate-hint"
            className="absolute inset-0 z-50 flex items-center justify-center bg-[#FFF9EC]/95"
          >
            <svg width="140" height="140" viewBox="0 0 140 140" aria-label="Rotate device to landscape">
              <rect x="44" y="20" width="52" height="90" rx="10" fill="#FFE082" stroke="#382C4E" strokeWidth="4" />
              <circle cx="70" cy="98" r="4" fill="#382C4E" />
              <path
                d="M 108 55 A 38 38 0 0 1 85 112"
                fill="none"
                stroke="#FF8A7A"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <polygon points="82,118 92,102 98,116" fill="#FF8A7A" />
            </svg>
          </div>
        )}
      </div>
    </StageContext.Provider>
  );
}
```

Create `src/App.tsx`:
```tsx
import { SafePlayStage } from './core/layout/SafePlayStage';

export function App() {
  return (
    <SafePlayStage>
      <div className="flex-1 flex items-center justify-center text-2xl font-extrabold">
        Wordling Island
      </div>
    </SafePlayStage>
  );
}

export default App;
```

Create `src/main.tsx`:
```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './core/theme/storybook.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

- [ ] **Step 5: Run tests and typecheck**

Run: `pnpm test && pnpm typecheck`
Expected: PASS (`SafePlayStage.test.tsx` 3 tests passing, 0 TS errors).

- [ ] **Step 6: Commit**

```bash
git add package.json tsconfig.json vite.config.ts index.html public/manifest.webmanifest src/
git commit -m "feat: scaffold React Vite project with touch-safe SafePlayStage"
```

---

### Task 2: Curriculum Data (60 Words Across 2 Islands) & Zero-Chinese Guard

**Files:**
- Create: `src/curriculum/types.ts`
- Create: `src/curriculum/data/fruitMeadow.ts`
- Create: `src/curriculum/data/cozyHome.ts`
- Create: `src/curriculum/curriculumRepository.ts`
- Test: `src/curriculum/__tests__/curriculum.test.ts`
- Test: `src/__tests__/zeroChineseGuard.test.ts`

**Interfaces:**
- Produces:
  - `DifficultyTier` (`1 | 2 | 3`)
  - `IslandId` (`'fruit-meadow' | 'cozy-home'`)
  - `WordItem` (`id`, `word`, `plural`, `article`: `'a' | 'an'`, `phonics`: `{ missingIndex: number; phonemes: string[] }`, `category`, `islandId`, `minTier`, `color`, `size`)
  - `WordTrainBlock` (`id`, `role`: `'subject' | 'verb' | 'complement'`, `text`, `audioKey`, `islandId`, `minTier`, `numberType?`: `'singular' | 'plural'`, `subjectKind?`: `'animal' | 'person' | 'fruit'`, `verbKind?`: `'copula-is' | 'copula-are' | 'action-eat' | 'action-sleep' | 'action-jump' | 'action-play'`, `complementKind?`: `'place' | 'food'`, `isSillyOk?`: `boolean`)
  - `getIslands()`, `getIslandById(id)`, `getAllWords()`, `getWordsForIsland(islandId, tier?)`, `getTrainBlocks(islandId?, includeAllIslands?)`, `getAllPets()`, `getAllFurniture()`

- [ ] **Step 1: Write failing tests for curriculum integrity and zero-Chinese guard**

Create `src/curriculum/__tests__/curriculum.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import {
  getAllFurniture,
  getAllPets,
  getAllWords,
  getIslands,
  getTrainBlocks,
  getWordsForIsland,
} from '../curriculumRepository';

describe('curriculumRepository', () => {
  it('provides 2 islands and 60 unique words (30 per island)', () => {
    const islands = getIslands();
    expect(islands).toHaveLength(2);

    const allWords = getAllWords();
    expect(allWords).toHaveLength(60);
    expect(new Set(allWords.map((w) => w.id)).size).toBe(60);

    expect(getWordsForIsland('fruit-meadow')).toHaveLength(30);
    expect(getWordsForIsland('cozy-home')).toHaveLength(30);
  });

  it('provides word train blocks across subject, verb, and complement roles', () => {
    const blocks = getTrainBlocks(undefined, true);
    expect(blocks.some((b) => b.role === 'subject')).toBe(true);
    expect(blocks.some((b) => b.role === 'verb')).toBe(true);
    expect(blocks.some((b) => b.role === 'complement')).toBe(true);
  });

  it('provides pets and furniture for the treehouse', () => {
    expect(getAllPets().length).toBeGreaterThanOrEqual(3);
    expect(getAllFurniture().length).toBeGreaterThanOrEqual(6);
  });
});
```

Create `src/__tests__/zeroChineseGuard.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

function collectSourceFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx|css|html|webmanifest)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

describe('Zero-Chinese Guard', () => {
  it('contains zero Chinese characters across src/, index.html, and manifest', () => {
    const srcFiles = collectSourceFiles(path.resolve(process.cwd(), 'src'));
    const extraFiles = [
      path.resolve(process.cwd(), 'index.html'),
      path.resolve(process.cwd(), 'public/manifest.webmanifest'),
    ];
    const cjkRegex = /[\u4e00-\u9fff]/;

    for (const file of [...srcFiles, ...extraFiles]) {
      const content = fs.readFileSync(file, 'utf8');
      expect(cjkRegex.test(content), `Chinese character found in ${file}`).toBe(false);
    }
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm test src/curriculum/__tests__/curriculum.test.ts src/__tests__/zeroChineseGuard.test.ts`
Expected: FAIL (`Cannot find module '../curriculumRepository'`).

- [ ] **Step 3: Implement `src/curriculum/types.ts`, `fruitMeadow.ts`, `cozyHome.ts`, and `curriculumRepository.ts`**

Create `src/curriculum/types.ts`:
```ts
export type DifficultyTier = 1 | 2 | 3;
export type IslandId = 'fruit-meadow' | 'cozy-home';

export type WordCategory =
  | 'fruit'
  | 'color'
  | 'size'
  | 'number'
  | 'verb'
  | 'animal'
  | 'furniture'
  | 'preposition'
  | 'object';

export interface WordItem {
  id: string;
  word: string;
  plural: string;
  article: 'a' | 'an';
  islandId: IslandId;
  category: WordCategory;
  minTier: DifficultyTier;
  color: string;
  size?: 'big' | 'small';
  phonics: {
    missingIndex: number;
    phonemes: string[];
  };
  audioKey: string;
}

export type SentenceSlotRole = 'subject' | 'verb' | 'complement';

export interface WordTrainBlock {
  id: string;
  role: SentenceSlotRole;
  text: string;
  audioKey: string;
  islandId: IslandId;
  minTier: DifficultyTier;
  numberType?: 'singular' | 'plural';
  subjectKind?: 'animal' | 'person' | 'fruit';
  verbKind?: 'copula-is' | 'copula-are' | 'action-eat' | 'action-sleep' | 'action-jump' | 'action-play';
  complementKind?: 'place' | 'food';
  actorId?: string;
  propId?: string;
  preposition?: 'in' | 'on' | 'under';
  tense?: 'present' | 'continuous' | 'past';
  isSillyOk?: boolean;
}

export interface IslandConfig {
  id: IslandId;
  title: string;
  subtitle: string;
  unlockStars: number;
  themeColor: string;
  accentColor: string;
}

export interface PetDefinition {
  id: string;
  name: string;
  species: string;
  starCost: number;
  unlockOrder: number;
  audioKey: string;
}

export interface FurnitureDefinition {
  id: string;
  name: string;
  phrase: string;
  starCost: number;
  unlockOrder: number;
  audioKey: string;
}
```

Create `src/curriculum/data/fruitMeadow.ts` with 30 distinct words (fruits, colors, sizes, numbers, verbs) and `FRUIT_MEADOW_TRAIN_BLOCKS` (remember: zero Chinese characters even in comments!).
```ts
import type { IslandConfig, WordItem, WordTrainBlock } from '../types';

export const FRUIT_MEADOW_ISLAND: IslandConfig = {
  id: 'fruit-meadow',
  title: 'Fruit Meadow',
  subtitle: 'Colors, Numbers & Tasty Words',
  unlockStars: 0,
  themeColor: '#B7E4C7',
  accentColor: '#FF8A7A',
};

const makeWord = (
  id: string,
  word: string,
  category: WordItem['category'],
  minTier: 1 | 2 | 3,
  color: string,
  missingIndex: number,
  phonemes: string[],
  plural = `${word}s`
): WordItem => ({
  id,
  word,
  plural,
  article: /^[aeiou]/i.test(word) ? 'an' : 'a',
  islandId: 'fruit-meadow',
  category,
  minTier,
  color,
  phonics: { missingIndex, phonemes },
  audioKey: id,
});

export const FRUIT_MEADOW_WORDS: WordItem[] = [
  makeWord('apple', 'apple', 'fruit', 1, '#FF6B6B', 0, ['a', 'p', 'p', 'l', 'e']),
  makeWord('banana', 'banana', 'fruit', 1, '#FFD166', 1, ['b', 'a', 'n', 'a', 'n', 'a']),
  makeWord('orange', 'orange', 'fruit', 1, '#FFA94D', 0, ['o', 'r', 'a', 'n', 'g', 'e']),
  makeWord('pear', 'pear', 'fruit', 1, '#B5E48C', 1, ['p', 'ea', 'r']),
  makeWord('grape', 'grape', 'fruit', 1, '#B197FC', 2, ['g', 'r', 'a', 'p', 'e']),
  makeWord('peach', 'peach', 'fruit', 2, '#FFADAD', 1, ['p', 'ea', 'ch'], 'peaches'),
  makeWord('lemon', 'lemon', 'fruit', 2, '#FFE066', 1, ['l', 'e', 'm', 'o', 'n']),
  makeWord('melon', 'melon', 'fruit', 2, '#8CE99A', 1, ['m', 'e', 'l', 'o', 'n']),
  makeWord('cherry', 'cherry', 'fruit', 2, '#FA5252', 2, ['ch', 'e', 'r', 'y'], 'cherries'),
  makeWord('plum', 'plum', 'fruit', 2, '#9775FA', 2, ['p', 'l', 'u', 'm']),
  makeWord('mango', 'mango', 'fruit', 3, '#FFC078', 1, ['m', 'a', 'n', 'g', 'o'], 'mangoes'),
  makeWord('berry', 'berry', 'fruit', 3, '#F06595', 1, ['b', 'e', 'r', 'y'], 'berries'),
  makeWord('kiwi', 'kiwi', 'fruit', 3, '#94D82D', 1, ['k', 'i', 'w', 'i']),
  makeWord('fig', 'fig', 'fruit', 3, '#845EF7', 1, ['f', 'i', 'g']),
  makeWord('lime', 'lime', 'fruit', 3, '#69DB7C', 1, ['l', 'i', 'm', 'e']),
  makeWord('red', 'red', 'color', 1, '#FF6B6B', 1, ['r', 'e', 'd'], 'red'),
  makeWord('yellow', 'yellow', 'color', 1, '#FFD166', 1, ['y', 'e', 'l', 'ow'], 'yellow'),
  makeWord('green', 'green', 'color', 1, '#69DB7C', 2, ['g', 'r', 'ee', 'n'], 'green'),
  makeWord('purple', 'purple', 'color', 2, '#B197FC', 1, ['p', 'ur', 'p', 'le'], 'purple'),
  makeWord('pink', 'pink', 'color', 2, '#FAA2C1', 1, ['p', 'i', 'n', 'k'], 'pink'),
  makeWord('big', 'big', 'size', 1, '#74C0FC', 1, ['b', 'i', 'g'], 'big'),
  makeWord('small', 'small', 'size', 1, '#A5D8FF', 2, ['s', 'm', 'a', 'll'], 'small'),
  makeWord('one', 'one', 'number', 1, '#FFE066', 0, ['w', 'uh', 'n'], 'one'),
  makeWord('two', 'two', 'number', 1, '#FFD43B', 1, ['t', 'oo'], 'two'),
  makeWord('three', 'three', 'number', 1, '#FCC419', 2, ['th', 'r', 'ee'], 'three'),
  makeWord('four', 'four', 'number', 2, '#FFA94D', 1, ['f', 'or'], 'four'),
  makeWord('five', 'five', 'number', 2, '#FF922B', 1, ['f', 'i', 'v'], 'five'),
  makeWord('eat', 'eat', 'verb', 1, '#FF8787', 0, ['ee', 't'], 'eats'),
  makeWord('wash', 'wash', 'verb', 2, '#74C0FC', 1, ['w', 'o', 'sh'], 'washes'),
  makeWord('pick', 'pick', 'verb', 3, '#8CE99A', 1, ['p', 'i', 'ck'], 'picks'),
];

export const FRUIT_MEADOW_TRAIN_BLOCKS: WordTrainBlock[] = [
  { id: 'sub-monkey', role: 'subject', text: 'The monkey', audioKey: 'the_monkey', islandId: 'fruit-meadow', minTier: 1, numberType: 'singular', subjectKind: 'animal', actorId: 'monkey' },
  { id: 'sub-monkeys', role: 'subject', text: 'Two monkeys', audioKey: 'two_monkeys', islandId: 'fruit-meadow', minTier: 1, numberType: 'plural', subjectKind: 'animal', actorId: 'monkey' },
  { id: 'sub-apple', role: 'subject', text: 'The apple', audioKey: 'the_apple', islandId: 'fruit-meadow', minTier: 1, numberType: 'singular', subjectKind: 'fruit', actorId: 'apple' },
  { id: 'sub-apples', role: 'subject', text: 'The apples', audioKey: 'the_apples', islandId: 'fruit-meadow', minTier: 2, numberType: 'plural', subjectKind: 'fruit', actorId: 'apple' },
  { id: 'verb-eats', role: 'verb', text: 'eats', audioKey: 'eats', islandId: 'fruit-meadow', minTier: 1, numberType: 'singular', verbKind: 'action-eat', tense: 'present' },
  { id: 'verb-eat', role: 'verb', text: 'eat', audioKey: 'eat', islandId: 'fruit-meadow', minTier: 1, numberType: 'plural', verbKind: 'action-eat', tense: 'present' },
  { id: 'verb-ate', role: 'verb', text: 'ate', audioKey: 'ate', islandId: 'fruit-meadow', minTier: 3, verbKind: 'action-eat', tense: 'past' },
  { id: 'verb-is', role: 'verb', text: 'is', audioKey: 'is', islandId: 'fruit-meadow', minTier: 1, numberType: 'singular', verbKind: 'copula-is', tense: 'present' },
  { id: 'verb-are', role: 'verb', text: 'are', audioKey: 'are', islandId: 'fruit-meadow', minTier: 2, numberType: 'plural', verbKind: 'copula-are', tense: 'present' },
  { id: 'comp-red-apple', role: 'complement', text: 'a red apple', audioKey: 'a_red_apple', islandId: 'fruit-meadow', minTier: 1, complementKind: 'food', propId: 'apple' },
  { id: 'comp-yellow-banana', role: 'complement', text: 'a yellow banana', audioKey: 'a_yellow_banana', islandId: 'fruit-meadow', minTier: 1, complementKind: 'food', propId: 'banana' },
  { id: 'comp-green-pear', role: 'complement', text: 'a green pear', audioKey: 'a_green_pear', islandId: 'fruit-meadow', minTier: 2, complementKind: 'food', propId: 'pear' },
];
```

Create `src/curriculum/data/cozyHome.ts` with 30 distinct words (pets, furniture/objects, prepositions, actions), `COZY_HOME_TRAIN_BLOCKS`, `TREEHOUSE_PETS`, and `TREEHOUSE_FURNITURE`.
```ts
import type {
  FurnitureDefinition,
  IslandConfig,
  PetDefinition,
  WordItem,
  WordTrainBlock,
} from '../types';

export const COZY_HOME_ISLAND: IslandConfig = {
  id: 'cozy-home',
  title: 'Cozy Home',
  subtitle: 'Pets, Rooms & Where Things Are',
  unlockStars: 12,
  themeColor: '#FFE5B4',
  accentColor: '#74C0FC',
};

const makeWord = (
  id: string,
  word: string,
  category: WordItem['category'],
  minTier: 1 | 2 | 3,
  color: string,
  missingIndex: number,
  phonemes: string[],
  plural = `${word}s`
): WordItem => ({
  id,
  word,
  plural,
  article: /^[aeiou]/i.test(word) ? 'an' : 'a',
  islandId: 'cozy-home',
  category,
  minTier,
  color,
  phonics: { missingIndex, phonemes },
  audioKey: id,
});

export const COZY_HOME_WORDS: WordItem[] = [
  makeWord('cat', 'cat', 'animal', 1, '#FFB703', 1, ['c', 'a', 't']),
  makeWord('dog', 'dog', 'animal', 1, '#D4A373', 1, ['d', 'o', 'g']),
  makeWord('frog', 'frog', 'animal', 1, '#70E000', 2, ['f', 'r', 'o', 'g']),
  makeWord('bird', 'bird', 'animal', 1, '#4CC9F0', 1, ['b', 'ir', 'd']),
  makeWord('rabbit', 'rabbit', 'animal', 2, '#F8EDEB', 1, ['r', 'a', 'b', 'i', 't']),
  makeWord('elephant', 'elephant', 'animal', 2, '#ADB5BD', 0, ['e', 'l', 'e', 'f', 'a', 'n', 't']),
  makeWord('fox', 'fox', 'animal', 2, '#F77F00', 1, ['f', 'o', 'x'], 'foxes'),
  makeWord('owl', 'owl', 'animal', 2, '#B08968', 0, ['ow', 'l']),
  makeWord('duck', 'duck', 'animal', 1, '#FFD166', 1, ['d', 'u', 'ck']),
  makeWord('fish', 'fish', 'animal', 1, '#48CAE4', 1, ['f', 'i', 'sh'], 'fish'),
  makeWord('bed', 'bed', 'furniture', 1, '#74C0FC', 1, ['b', 'e', 'd']),
  makeWord('chair', 'chair', 'furniture', 1, '#F4A261', 2, ['ch', 'ai', 'r']),
  makeWord('box', 'box', 'furniture', 1, '#E9C46A', 1, ['b', 'o', 'x'], 'boxes'),
  makeWord('table', 'table', 'furniture', 2, '#DDA15E', 1, ['t', 'a', 'b', 'le']),
  makeWord('sofa', 'sofa', 'furniture', 2, '#FF8A7A', 1, ['s', 'o', 'f', 'a']),
  makeWord('cup', 'cup', 'object', 1, '#A5D8FF', 1, ['c', 'u', 'p']),
  makeWord('hat', 'hat', 'object', 1, '#FF6B6B', 1, ['h', 'a', 't']),
  makeWord('lamp', 'lamp', 'furniture', 2, '#FFE066', 1, ['l', 'a', 'm', 'p']),
  makeWord('rug', 'rug', 'furniture', 2, '#B197FC', 1, ['r', 'u', 'g']),
  makeWord('book', 'book', 'object', 1, '#69DB7C', 1, ['b', 'oo', 'k']),
  makeWord('clock', 'clock', 'object', 3, '#FFA94D', 2, ['c', 'l', 'o', 'ck']),
  makeWord('shoe', 'shoe', 'object', 2, '#845EF7', 2, ['sh', 'oo']),
  makeWord('in', 'in', 'preposition', 2, '#74C0FC', 0, ['i', 'n'], 'in'),
  makeWord('on', 'on', 'preposition', 2, '#69DB7C', 0, ['o', 'n'], 'on'),
  makeWord('under', 'under', 'preposition', 2, '#FF8A7A', 0, ['u', 'n', 'd', 'er'], 'under'),
  makeWord('sleep', 'sleep', 'verb', 1, '#B197FC', 2, ['s', 'l', 'ee', 'p'], 'sleeps'),
  makeWord('jump', 'jump', 'verb', 1, '#FFD166', 1, ['j', 'u', 'm', 'p'], 'jumps'),
  makeWord('sit', 'sit', 'verb', 2, '#8CE99A', 1, ['s', 'i', 't'], 'sits'),
  makeWord('run', 'run', 'verb', 2, '#FF8787', 1, ['r', 'u', 'n'], 'runs'),
  makeWord('play', 'play', 'verb', 3, '#4CC9F0', 2, ['p', 'l', 'ay'], 'plays'),
];

export const COZY_HOME_TRAIN_BLOCKS: WordTrainBlock[] = [
  { id: 'sub-cat', role: 'subject', text: 'The cat', audioKey: 'the_cat', islandId: 'cozy-home', minTier: 1, numberType: 'singular', subjectKind: 'animal', actorId: 'cat' },
  { id: 'sub-cats', role: 'subject', text: 'The cats', audioKey: 'the_cats', islandId: 'cozy-home', minTier: 2, numberType: 'plural', subjectKind: 'animal', actorId: 'cat' },
  { id: 'sub-frog', role: 'subject', text: 'The frog', audioKey: 'the_frog', islandId: 'cozy-home', minTier: 1, numberType: 'singular', subjectKind: 'animal', actorId: 'frog' },
  { id: 'sub-elephant', role: 'subject', text: 'The elephant', audioKey: 'the_elephant', islandId: 'cozy-home', minTier: 2, numberType: 'singular', subjectKind: 'animal', actorId: 'elephant', isSillyOk: true },
  { id: 'verb-is-sleeping', role: 'verb', text: 'is sleeping', audioKey: 'is_sleeping', islandId: 'cozy-home', minTier: 2, numberType: 'singular', verbKind: 'action-sleep', tense: 'continuous' },
  { id: 'verb-are-sleeping', role: 'verb', text: 'are sleeping', audioKey: 'are_sleeping', islandId: 'cozy-home', minTier: 2, numberType: 'plural', verbKind: 'action-sleep', tense: 'continuous' },
  { id: 'verb-is-jumping', role: 'verb', text: 'is jumping', audioKey: 'is_jumping', islandId: 'cozy-home', minTier: 2, numberType: 'singular', verbKind: 'action-jump', tense: 'continuous' },
  { id: 'verb-played', role: 'verb', text: 'played', audioKey: 'played', islandId: 'cozy-home', minTier: 3, verbKind: 'action-play', tense: 'past' },
  { id: 'comp-on-bed', role: 'complement', text: 'on the bed', audioKey: 'on_the_bed', islandId: 'cozy-home', minTier: 1, complementKind: 'place', propId: 'bed', preposition: 'on' },
  { id: 'comp-under-chair', role: 'complement', text: 'under the chair', audioKey: 'under_the_chair', islandId: 'cozy-home', minTier: 2, complementKind: 'place', propId: 'chair', preposition: 'under' },
  { id: 'comp-in-box', role: 'complement', text: 'in the box', audioKey: 'in_the_box', islandId: 'cozy-home', minTier: 2, complementKind: 'place', propId: 'box', preposition: 'in' },
  { id: 'comp-in-cup', role: 'complement', text: 'in the cup', audioKey: 'in_the_cup', islandId: 'cozy-home', minTier: 2, complementKind: 'place', propId: 'cup', preposition: 'in', isSillyOk: true },
];

export const TREEHOUSE_PETS: PetDefinition[] = [
  { id: 'pet-fox', name: 'Pip the Fox', species: 'fox', starCost: 0, unlockOrder: 1, audioKey: 'the_fox' },
  { id: 'pet-dino', name: 'Bobo the Dino', species: 'dino', starCost: 6, unlockOrder: 2, audioKey: 'the_dino' },
  { id: 'pet-owl', name: 'Lulu the Owl', species: 'owl', starCost: 10, unlockOrder: 3, audioKey: 'the_owl' },
];

export const TREEHOUSE_FURNITURE: FurnitureDefinition[] = [
  { id: 'furn-bed', name: 'Blue Bed', phrase: "It's a blue bed!", starCost: 0, unlockOrder: 1, audioKey: 'blue_bed' },
  { id: 'furn-chair', name: 'Cozy Chair', phrase: "It's a cozy chair!", starCost: 4, unlockOrder: 2, audioKey: 'cozy_chair' },
  { id: 'furn-lamp', name: 'Star Lamp', phrase: "It's a star lamp!", starCost: 6, unlockOrder: 3, audioKey: 'star_lamp' },
  { id: 'furn-sofa', name: 'Cloud Sofa', phrase: "It's a cloud sofa!", starCost: 8, unlockOrder: 4, audioKey: 'cloud_sofa' },
  { id: 'furn-table', name: 'Oak Table', phrase: "It's an oak table!", starCost: 10, unlockOrder: 5, audioKey: 'oak_table' },
  { id: 'furn-rug', name: 'Rainbow Rug', phrase: "It's a rainbow rug!", starCost: 12, unlockOrder: 6, audioKey: 'rainbow_rug' },
];
```

Create `src/curriculum/curriculumRepository.ts`:
```ts
import {
  COZY_HOME_ISLAND,
  COZY_HOME_TRAIN_BLOCKS,
  COZY_HOME_WORDS,
  TREEHOUSE_FURNITURE,
  TREEHOUSE_PETS,
} from './data/cozyHome';
import {
  FRUIT_MEADOW_ISLAND,
  FRUIT_MEADOW_TRAIN_BLOCKS,
  FRUIT_MEADOW_WORDS,
} from './data/fruitMeadow';
import type {
  DifficultyTier,
  FurnitureDefinition,
  IslandConfig,
  IslandId,
  PetDefinition,
  WordItem,
  WordTrainBlock,
} from './types';

const ISLANDS: IslandConfig[] = [FRUIT_MEADOW_ISLAND, COZY_HOME_ISLAND];
const ALL_WORDS: WordItem[] = [...FRUIT_MEADOW_WORDS, ...COZY_HOME_WORDS];
const ALL_BLOCKS: WordTrainBlock[] = [
  ...FRUIT_MEADOW_TRAIN_BLOCKS,
  ...COZY_HOME_TRAIN_BLOCKS,
];

export function getIslands(): IslandConfig[] {
  return ISLANDS;
}

export function getIslandById(id: IslandId): IslandConfig {
  return ISLANDS.find((island) => island.id === id) ?? FRUIT_MEADOW_ISLAND;
}

export function getAllWords(): WordItem[] {
  return ALL_WORDS;
}

export function getWordsForIsland(
  islandId: IslandId,
  tier?: DifficultyTier
): WordItem[] {
  return ALL_WORDS.filter(
    (word) => word.islandId === islandId && (tier === undefined || word.minTier <= tier)
  );
}

export function getTrainBlocks(
  islandId?: IslandId,
  includeAllIslands = false
): WordTrainBlock[] {
  if (includeAllIslands || !islandId) {
    return ALL_BLOCKS;
  }
  return ALL_BLOCKS.filter((block) => block.islandId === islandId);
}

export function getAllPets(): PetDefinition[] {
  return TREEHOUSE_PETS;
}

export function getAllFurniture(): FurnitureDefinition[] {
  return TREEHOUSE_FURNITURE;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `pnpm test`
Expected: PASS (all curriculum and zero-Chinese guard tests passing).

- [ ] **Step 5: Commit**

```bash
git add src/curriculum src/__tests__/zeroChineseGuard.test.ts
git commit -m "feat: add 60-word curriculum data and zero-Chinese guard test"
```

---

### Task 3: Leitner Scheduler, WordTrain Validator, ProgressStore & State Reducer

**Files:**
- Create: `src/curriculum/leitnerScheduler.ts`
- Create: `src/curriculum/wordTrainValidator.ts`
- Create: `src/core/storage/progressStore.ts`
- Create: `src/state/progressReducer.ts`
- Create: `src/state/GameContext.tsx`
- Test: `src/curriculum/__tests__/leitnerAndValidator.test.ts`
- Test: `src/state/__tests__/progressAndStore.test.ts`

**Interfaces:**
- Produces:
  - `GameKind` (`'feed-monster' | 'word-train' | 'bubble-pop'`)
  - `SkillTag` (`'listening' | 'phonics' | 'spelling' | 'grammar'`)
  - `MasteryBox` (`0 | 1 | 2 | 3 | 4`)
  - `MasteryRecord` (`wordId`, `box`, `correctCount`, `attemptCount`, `seenGames`, `passedPhonics`, `passedSpelling`, `passedGrammar`, `lastPromotedAt`, `nextReviewAt`)
  - `createInitialMastery(wordId): MasteryRecord`
  - `recordAnswer(record, params: { isCorrect: boolean; firstTry: boolean; assisted: boolean; gameKind: GameKind; tier: DifficultyTier; skillTag?: SkillTag; nowMs: number }): MasteryRecord`
  - `isWordFullyMastered(record?: MasteryRecord): boolean`
  - `needsPolish(record: MasteryRecord | undefined, nowMs: number): boolean`
  - `getMasteryStats(words, masteryMap, nowMs): { totalWords: number; masteredCount: number; learningCount: number; dueCount: number; byIsland: Record<IslandId, { total: number; mastered: number }> }`
  - `composeRoundWords(words, masteryMap, count, nowMs, randomFn?): WordItem[]`
  - `selectWeightedWords(words, masteryMap, count, nowMs, randomFn?): WordItem[]`
  - `validateWordTrain(selection: { subject?: WordTrainBlock; verb?: WordTrainBlock; complement?: WordTrainBlock }, sillyMode: boolean): { valid: boolean; reason?: 'missing-part' | 'subject-verb-agreement' | 'silly-locked' | 'meaning-mismatch'; suggestedHintRole?: SentenceSlotRole; sentence: string }`
  - `ProgressState`, `loadProgressState(storage?)`, `saveProgressState(state, storage?)`
  - `ISLAND_2_STAR_THRESHOLD = 12`, `progressReducer`, `isIslandUnlocked(state, islandId)`, `isSillyModeAvailable(state, islandId)`
  - `GameProvider`, `useGame()`

- [ ] **Step 1: Write failing tests for LeitnerScheduler, WordTrainValidator, ProgressStore, and progressReducer**

Create `src/curriculum/__tests__/leitnerAndValidator.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import {
  composeRoundWords,
  createInitialMastery,
  getMasteryStats,
  isWordFullyMastered,
  needsPolish,
  recordAnswer,
  selectWeightedWords,
} from '../leitnerScheduler';
import { getAllWords, getTrainBlocks, getWordsForIsland } from '../curriculumRepository';
import { validateWordTrain } from '../wordTrainValidator';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

describe('LeitnerScheduler 5-level True Mastery', () => {
  it('blocks same-day double promotion and blocks promotion on assisted or retry answers', () => {
    const t0 = 10_000_000;
    const initial = createInitialMastery('apple');

    const box1 = recordAnswer(initial, {
      isCorrect: true,
      firstTry: true,
      assisted: false,
      gameKind: 'feed-monster',
      tier: 1,
      skillTag: 'listening',
      nowMs: t0,
    });
    expect(box1.box).toBe(1);

    // Same-day repeat does not jump to box 2
    const sameDay = recordAnswer(box1, {
      isCorrect: true,
      firstTry: true,
      assisted: false,
      gameKind: 'bubble-pop',
      tier: 1,
      skillTag: 'listening',
      nowMs: t0 + 5 * 60 * 1000,
    });
    expect(sameDay.box).toBe(1);

    // Retry or assisted answer after interval does not promote
    const assistedAfterDue = recordAnswer(box1, {
      isCorrect: true,
      firstTry: false,
      assisted: true,
      gameKind: 'bubble-pop',
      tier: 1,
      skillTag: 'listening',
      nowMs: t0 + 13 * HOUR,
    });
    expect(assistedAfterDue.box).toBe(1);
  });

  it('requires spaced intervals plus cross-skill/game diversity to reach Box 4 Mastered', () => {
    const t0 = 10_000_000;
    let rec = createInitialMastery('cat');

    // Day 0 -> Box 1
    rec = recordAnswer(rec, { isCorrect: true, firstTry: true, assisted: false, gameKind: 'feed-monster', tier: 2, skillTag: 'listening', nowMs: t0 });
    expect(rec.box).toBe(1);

    // +13h -> Box 2
    rec = recordAnswer(rec, { isCorrect: true, firstTry: true, assisted: false, gameKind: 'feed-monster', tier: 2, skillTag: 'listening', nowMs: t0 + 13 * HOUR });
    expect(rec.box).toBe(2);

    // +3d -> Box 3
    rec = recordAnswer(rec, { isCorrect: true, firstTry: true, assisted: false, gameKind: 'feed-monster', tier: 2, skillTag: 'listening', nowMs: t0 + 13 * HOUR + 3 * DAY + 1000 });
    expect(rec.box).toBe(3);

    // +7d in same game without phonics/grammar -> stays Box 3 for Tier 2
    const stillBox3 = recordAnswer(rec, { isCorrect: true, firstTry: true, assisted: false, gameKind: 'feed-monster', tier: 2, skillTag: 'listening', nowMs: t0 + 13 * HOUR + 11 * DAY });
    expect(stillBox3.box).toBe(3);
    expect(isWordFullyMastered(stillBox3)).toBe(false);

    // Passing phonics/grammar promotes to Box 4 Mastered
    const box4 = recordAnswer(stillBox3, { isCorrect: true, firstTry: true, assisted: false, gameKind: 'bubble-pop', tier: 2, skillTag: 'phonics', nowMs: t0 + 13 * HOUR + 11 * DAY + 500 });
    expect(box4.box).toBe(4);
    expect(isWordFullyMastered(box4)).toBe(true);
  });

  it('keeps Box 4 golden status and flags needsPolish when overdue or missed', () => {
    const t0 = 1_000_000;
    const mastered = {
      ...createInitialMastery('apple'),
      box: 4 as const,
      seenGames: ['feed-monster' as const, 'bubble-pop' as const],
      nextReviewAt: t0 + 14 * DAY,
    };
    const missed = recordAnswer(mastered, {
      isCorrect: false,
      firstTry: true,
      assisted: false,
      gameKind: 'feed-monster',
      tier: 1,
      nowMs: t0 + 15 * DAY,
    });
    expect(missed.box).toBe(4);
    expect(needsPolish(missed, t0 + 15 * DAY)).toBe(true);
  });

  it('composes interleaved round with warm-up, new/learning, and due words', () => {
    const words = getWordsForIsland('fruit-meadow').slice(0, 8);
    const now = 50_000_000;
    const masteryMap = {
      [words[0].id]: { ...createInitialMastery(words[0].id), box: 2 as const, nextReviewAt: now + 5 * DAY },
      [words[1].id]: { ...createInitialMastery(words[1].id), box: 1 as const, nextReviewAt: now - 1000 },
    };
    const round = composeRoundWords(words, masteryMap, 5, now, () => 0.1);
    expect(round).toHaveLength(5);
    expect(round[0].id).toBe(words[0].id);
    expect(round.map((w) => w.id)).toContain(words[1].id);
  });

  it('prioritizes due and new words ahead of future-scheduled words', () => {
    const words = getWordsForIsland('fruit-meadow').slice(0, 4);
    const now = 10_000_000;
    const masteryMap = {
      [words[0].id]: { ...createInitialMastery(words[0].id), box: 4 as const, nextReviewAt: now + 999_999 },
      [words[1].id]: { ...createInitialMastery(words[1].id), box: 1 as const, nextReviewAt: now - 1000 },
    };
    const picked = selectWeightedWords(words, masteryMap, 2, now, () => 0);
    expect(picked.map((w) => w.id)).toContain(words[1].id);
    expect(picked.map((w) => w.id)).not.toContain(words[0].id);
  });

  it('computes accurate total and per-island mastery counts', () => {
    const allWords = getAllWords();
    const now = 10_000_000;
    const masteryMap = {
      apple: { ...createInitialMastery('apple'), box: 4 as const, nextReviewAt: now + 5 * DAY },
      cat: { ...createInitialMastery('cat'), box: 4 as const, nextReviewAt: now - 100 },
      dog: { ...createInitialMastery('dog'), box: 1 as const, nextReviewAt: now + DAY },
    };
    const stats = getMasteryStats(allWords, masteryMap, now);
    expect(stats.totalWords).toBe(60);
    expect(stats.masteredCount).toBe(2);
    expect(stats.learningCount).toBe(1);
    expect(stats.dueCount).toBe(1);
    expect(stats.byIsland['fruit-meadow'].mastered).toBe(1);
    expect(stats.byIsland['cozy-home'].mastered).toBe(1);
  });
});

describe('WordTrainValidator', () => {
  const blocks = getTrainBlocks(undefined, true);
  const byId = (id: string) => blocks.find((b) => b.id === id)!;

  it('rejects plural subject with singular verb', () => {
    const result = validateWordTrain(
      {
        subject: byId('sub-cats'),
        verb: byId('verb-is-sleeping'),
        complement: byId('comp-on-bed'),
      },
      false
    );
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('subject-verb-agreement');
    expect(result.suggestedHintRole).toBe('verb');
  });

  it('blocks silly combinations when sillyMode is off and allows them when on', () => {
    const sillyCombo = {
      subject: byId('sub-elephant'),
      verb: byId('verb-is-sleeping'),
      complement: byId('comp-in-cup'),
    };
    expect(validateWordTrain(sillyCombo, false).valid).toBe(false);
    expect(validateWordTrain(sillyCombo, true).valid).toBe(true);
    expect(validateWordTrain(sillyCombo, true).sentence).toBe('The elephant is sleeping in the cup!');
  });
});
```

Create `src/state/__tests__/progressAndStore.test.ts`:
```ts
import { describe, expect, it } from 'vitest';
import {
  createDefaultProgressState,
  loadProgressState,
  saveProgressState,
} from '../../core/storage/progressStore';
import {
  ISLAND_2_STAR_THRESHOLD,
  isIslandUnlocked,
  isSillyModeAvailable,
  progressReducer,
} from '../progressReducer';

describe('progressStore', () => {
  it('recovers safely to defaults on corrupt JSON', () => {
    const fakeStorage = {
      getItem: () => '{broken json',
      setItem: () => {},
    } as unknown as Storage;
    const loaded = loadProgressState(fakeStorage);
    expect(loaded).toEqual(createDefaultProgressState());
  });

  it('round-trips saved state', () => {
    const store = new Map<string, string>();
    const fakeStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    } as unknown as Storage;
    const state = { ...createDefaultProgressState(), totalStars: 15, selectedTier: 2 as const };
    saveProgressState(state, fakeStorage);
    expect(loadProgressState(fakeStorage).totalStars).toBe(15);
    expect(loadProgressState(fakeStorage).selectedTier).toBe(2);
  });
});

describe('progressReducer', () => {
  it('unlocks Island 2 at 12 stars or when parentUnlockAll is enabled', () => {
    let state = createDefaultProgressState();
    expect(isIslandUnlocked(state, 'fruit-meadow')).toBe(true);
    expect(isIslandUnlocked(state, 'cozy-home')).toBe(false);

    state = progressReducer(state, { type: 'ADD_STARS', amount: ISLAND_2_STAR_THRESHOLD });
    expect(isIslandUnlocked(state, 'cozy-home')).toBe(true);

    let locked = createDefaultProgressState();
    locked = progressReducer(locked, { type: 'SET_UNLOCK_ALL', enabled: true });
    expect(isIslandUnlocked(locked, 'cozy-home')).toBe(true);
    expect(isSillyModeAvailable(locked, 'fruit-meadow')).toBe(true);
  });

  it('lights up word sticker on correct answer and resets cleanly', () => {
    let state = createDefaultProgressState();
    state = progressReducer(state, {
      type: 'RECORD_WORD_RESULT',
      wordId: 'apple',
      isCorrect: true,
      firstTry: true,
      assisted: false,
      gameKind: 'feed-monster',
      skillTag: 'listening',
      nowMs: 1000,
    });
    expect(state.unlockedStickers).toContain('apple');
    expect(state.wordMastery.apple.box).toBe(1);

    state = progressReducer(state, { type: 'RESET_PROGRESS' });
    expect(state).toEqual(createDefaultProgressState());
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm test src/curriculum/__tests__/leitnerAndValidator.test.ts src/state/__tests__/progressAndStore.test.ts`
Expected: FAIL (missing modules).

- [ ] **Step 3: Implement `leitnerScheduler.ts`, `wordTrainValidator.ts`, `progressStore.ts`, `progressReducer.ts`, and `GameContext.tsx`**

Create `src/curriculum/leitnerScheduler.ts`:
```ts
import type { DifficultyTier, IslandId, WordItem } from './types';

export type GameKind = 'feed-monster' | 'word-train' | 'bubble-pop';
export type SkillTag = 'listening' | 'phonics' | 'spelling' | 'grammar';
export type MasteryBox = 0 | 1 | 2 | 3 | 4;

export interface MasteryRecord {
  wordId: string;
  box: MasteryBox;
  correctCount: number;
  attemptCount: number;
  seenGames: GameKind[];
  passedPhonics: boolean;
  passedSpelling: boolean;
  passedGrammar: boolean;
  lastPromotedAt: number;
  nextReviewAt: number;
}

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

const BOX_INTERVALS_MS: Record<MasteryBox, number> = {
  0: 0,
  1: 12 * HOUR,
  2: 3 * DAY,
  3: 7 * DAY,
  4: 14 * DAY,
};

export function createInitialMastery(wordId: string): MasteryRecord {
  return {
    wordId,
    box: 0,
    correctCount: 0,
    attemptCount: 0,
    seenGames: [],
    passedPhonics: false,
    passedSpelling: false,
    passedGrammar: false,
    lastPromotedAt: 0,
    nextReviewAt: 0,
  };
}

export function meetsMasteryCriteria(record: MasteryRecord, tier: DifficultyTier): boolean {
  if (tier === 1) {
    return record.seenGames.length >= 2;
  }
  if (tier === 2) {
    return record.passedPhonics || record.passedGrammar;
  }
  return record.passedSpelling && record.passedGrammar;
}

export function isWordFullyMastered(record?: MasteryRecord): boolean {
  return record?.box === 4;
}

export function needsPolish(record: MasteryRecord | undefined, nowMs: number): boolean {
  return Boolean(record && record.box === 4 && record.nextReviewAt <= nowMs);
}

export function recordAnswer(
  record: MasteryRecord,
  params: {
    isCorrect: boolean;
    firstTry: boolean;
    assisted: boolean;
    gameKind: GameKind;
    tier: DifficultyTier;
    skillTag?: SkillTag;
    nowMs: number;
  }
): MasteryRecord {
  const { isCorrect, firstTry, assisted, gameKind, tier, skillTag, nowMs } = params;
  const seenGames = record.seenGames.includes(gameKind)
    ? record.seenGames
    : [...record.seenGames, gameKind];
  const unassistedFirstTry = isCorrect && firstTry && !assisted;
  const passedPhonics = record.passedPhonics || (unassistedFirstTry && skillTag === 'phonics');
  const passedSpelling = record.passedSpelling || (unassistedFirstTry && skillTag === 'spelling');
  const passedGrammar = record.passedGrammar || (unassistedFirstTry && skillTag === 'grammar');

  const updatedBase: MasteryRecord = {
    ...record,
    seenGames,
    passedPhonics,
    passedSpelling,
    passedGrammar,
    correctCount: record.correctCount + (isCorrect ? 1 : 0),
    attemptCount: record.attemptCount + 1,
  };

  if (!isCorrect) {
    if (record.box === 4) {
      return { ...updatedBase, box: 4, nextReviewAt: nowMs };
    }
    return {
      ...updatedBase,
      box: record.box === 0 ? 0 : 1,
      nextReviewAt: nowMs,
    };
  }

  if (!unassistedFirstTry) {
    return updatedBase;
  }

  // Refresh overdue Mastered word without dropping its crown
  if (record.box === 4) {
    return {
      ...updatedBase,
      box: 4,
      lastPromotedAt: nowMs,
      nextReviewAt: nowMs + BOX_INTERVALS_MS[4],
    };
  }

  const canPromoteByTime = record.box === 0 || nowMs >= record.nextReviewAt;
  if (!canPromoteByTime) {
    return updatedBase;
  }

  let nextBox = Math.min(4, record.box + 1) as MasteryBox;
  if (nextBox === 4 && !meetsMasteryCriteria(updatedBase, tier)) {
    nextBox = 3;
  }

  return {
    ...updatedBase,
    box: nextBox,
    lastPromotedAt: nextBox > record.box ? nowMs : record.lastPromotedAt,
    nextReviewAt: nowMs + BOX_INTERVALS_MS[nextBox],
  };
}

export function selectWeightedWords(
  words: WordItem[],
  masteryMap: Record<string, MasteryRecord>,
  count: number,
  nowMs: number,
  randomFn: () => number = Math.random
): WordItem[] {
  const scored = words.map((word) => {
    const rec = masteryMap[word.id];
    let priority = 2;
    if (!rec || rec.box === 0) {
      priority = 3;
    } else if (rec.nextReviewAt <= nowMs) {
      priority = 4;
    } else if (rec.box === 4) {
      priority = 0;
    } else {
      priority = 1;
    }
    return { word, priority, tie: randomFn() };
  });

  scored.sort((a, b) => b.priority - a.priority || a.tie - b.tie);
  return scored.slice(0, Math.min(count, scored.length)).map((s) => s.word);
}

export function composeRoundWords(
  words: WordItem[],
  masteryMap: Record<string, MasteryRecord>,
  count: number,
  nowMs: number,
  randomFn: () => number = Math.random
): WordItem[] {
  const picked: WordItem[] = [];
  const used = new Set<string>();
  const addWord = (word: WordItem | undefined) => {
    if (word && !used.has(word.id) && picked.length < count) {
      used.add(word.id);
      picked.push(word);
    }
  };

  // Slot 1: Warm-up familiar/learned word for quick confidence win
  const warmUpPool = words.filter((w) => {
    const rec = masteryMap[w.id];
    return rec && rec.box >= 1 && rec.nextReviewAt > nowMs;
  });
  if (warmUpPool.length > 0) {
    addWord(warmUpPool[Math.floor(randomFn() * warmUpPool.length)]);
  }

  // Due words + New/Learning words
  const duePool = words.filter((w) => {
    const rec = masteryMap[w.id];
    return rec && rec.box >= 1 && rec.nextReviewAt <= nowMs;
  });
  const newOrLearningPool = words.filter((w) => {
    const rec = masteryMap[w.id];
    return !rec || rec.box <= 1;
  });

  for (const w of newOrLearningPool.slice(0, 3)) addWord(w);
  for (const w of duePool.slice(0, 2)) addWord(w);

  if (picked.length < count) {
    const fallback = selectWeightedWords(
      words.filter((w) => !used.has(w.id)),
      masteryMap,
      count - picked.length,
      nowMs,
      randomFn
    );
    for (const w of fallback) addWord(w);
  }

  return picked;
}

export function getMasteryStats(
  words: WordItem[],
  masteryMap: Record<string, MasteryRecord>,
  nowMs: number
): {
  totalWords: number;
  masteredCount: number;
  learningCount: number;
  dueCount: number;
  byIsland: Record<IslandId, { total: number; mastered: number }>;
} {
  let masteredCount = 0;
  let learningCount = 0;
  let dueCount = 0;
  const byIsland: Record<IslandId, { total: number; mastered: number }> = {
    'fruit-meadow': { total: 0, mastered: 0 },
    'cozy-home': { total: 0, mastered: 0 },
  };

  for (const word of words) {
    byIsland[word.islandId].total += 1;
    const rec = masteryMap[word.id];
    if (!rec || rec.box === 0) continue;
    if (rec.box === 4) {
      masteredCount += 1;
      byIsland[word.islandId].mastered += 1;
    } else {
      learningCount += 1;
    }
    if (rec.nextReviewAt <= nowMs) {
      dueCount += 1;
    }
  }

  return {
    totalWords: words.length,
    masteredCount,
    learningCount,
    dueCount,
    byIsland,
  };
}
```

Create `src/curriculum/wordTrainValidator.ts`:
```ts
import type { SentenceSlotRole, WordTrainBlock } from './types';

export interface TrainSelection {
  subject?: WordTrainBlock;
  verb?: WordTrainBlock;
  complement?: WordTrainBlock;
}

export interface TrainValidationResult {
  valid: boolean;
  reason?: 'missing-part' | 'subject-verb-agreement' | 'silly-locked' | 'meaning-mismatch';
  suggestedHintRole?: SentenceSlotRole;
  sentence: string;
}

export function validateWordTrain(
  selection: TrainSelection,
  sillyMode: boolean
): TrainValidationResult {
  const { subject, verb, complement } = selection;
  if (!subject || !verb || !complement) {
    const missing: SentenceSlotRole = !subject
      ? 'subject'
      : !verb
      ? 'verb'
      : 'complement';
    return {
      valid: false,
      reason: 'missing-part',
      suggestedHintRole: missing,
      sentence: '',
    };
  }

  if (
    subject.numberType &&
    verb.numberType &&
    subject.numberType !== verb.numberType
  ) {
    return {
      valid: false,
      reason: 'subject-verb-agreement',
      suggestedHintRole: 'verb',
      sentence: '',
    };
  }

  const usesSillyPart = Boolean(subject.isSillyOk || complement.isSillyOk);
  if (usesSillyPart && !sillyMode) {
    return {
      valid: false,
      reason: 'silly-locked',
      suggestedHintRole: 'complement',
      sentence: '',
    };
  }

  if (verb.verbKind === 'action-eat' && complement.complementKind === 'place' && !sillyMode) {
    return {
      valid: false,
      reason: 'meaning-mismatch',
      suggestedHintRole: 'complement',
      sentence: '',
    };
  }

  if (
    (verb.verbKind === 'action-sleep' || verb.verbKind === 'action-jump' || verb.verbKind === 'action-play') &&
    complement.complementKind === 'food' &&
    !sillyMode
  ) {
    return {
      valid: false,
      reason: 'meaning-mismatch',
      suggestedHintRole: 'complement',
      sentence: '',
    };
  }

  if (subject.subjectKind === 'fruit' && verb.verbKind === 'action-eat' && !sillyMode) {
    return {
      valid: false,
      reason: 'meaning-mismatch',
      suggestedHintRole: 'subject',
      sentence: '',
    };
  }

  const sentence = `${subject.text} ${verb.text} ${complement.text}!`;
  return { valid: true, sentence };
}
```

Create `src/core/storage/progressStore.ts`:
```ts
import type { MasteryRecord } from '../../curriculum/leitnerScheduler';
import type { DifficultyTier, IslandId } from '../../curriculum/types';

export const PROGRESS_SCHEMA_VERSION = 1;
const STORAGE_KEY = 'wordling_island_progress_v1';

export interface TreehousePlacement {
  itemId: string;
  kind: 'pet' | 'furniture';
  x: number;
  y: number;
}

export interface ProgressState {
  schemaVersion: number;
  selectedTier: DifficultyTier;
  totalStars: number;
  parentUnlockAll: boolean;
  sillyModeEnabled: boolean;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  wordMastery: Record<string, MasteryRecord>;
  unlockedStickers: string[];
  unlockedPets: string[];
  unlockedFurniture: string[];
  completedTrainIslands: IslandId[];
  treehouseLayout: TreehousePlacement[];
}

export function createDefaultProgressState(): ProgressState {
  return {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    selectedTier: 1,
    totalStars: 0,
    parentUnlockAll: false,
    sillyModeEnabled: false,
    soundEnabled: true,
    voiceEnabled: true,
    wordMastery: {},
    unlockedStickers: [],
    unlockedPets: ['pet-fox'],
    unlockedFurniture: ['furn-bed'],
    completedTrainIslands: [],
    treehouseLayout: [
      { itemId: 'furn-bed', kind: 'furniture', x: 0.68, y: 0.72 },
      { itemId: 'pet-fox', kind: 'pet', x: 0.34, y: 0.74 },
    ],
  };
}

export function loadProgressState(
  storage: Storage | undefined = typeof window !== 'undefined' ? window.localStorage : undefined
): ProgressState {
  if (!storage) return createDefaultProgressState();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgressState();
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    if (!parsed || parsed.schemaVersion !== PROGRESS_SCHEMA_VERSION) {
      return createDefaultProgressState();
    }
    return { ...createDefaultProgressState(), ...parsed };
  } catch {
    return createDefaultProgressState();
  }
}

export function saveProgressState(
  state: ProgressState,
  storage: Storage | undefined = typeof window !== 'undefined' ? window.localStorage : undefined
): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors cleanly
  }
}
```

Create `src/state/progressReducer.ts`:
```ts
import {
  createDefaultProgressState,
  type ProgressState,
  type TreehousePlacement,
} from '../core/storage/progressStore';
import {
  createInitialMastery,
  recordAnswer,
  type GameKind,
  type SkillTag,
} from '../curriculum/leitnerScheduler';
import type { DifficultyTier, IslandId } from '../curriculum/types';

export const ISLAND_2_STAR_THRESHOLD = 12;

export type ProgressAction =
  | { type: 'SET_TIER'; tier: DifficultyTier }
  | { type: 'ADD_STARS'; amount: number }
  | {
      type: 'RECORD_WORD_RESULT';
      wordId: string;
      isCorrect: boolean;
      firstTry: boolean;
      assisted: boolean;
      gameKind: GameKind;
      skillTag?: SkillTag;
      nowMs?: number;
    }
  | { type: 'COMPLETE_WORD_TRAIN'; islandId: IslandId }
  | { type: 'SET_SILLY_MODE'; enabled: boolean }
  | { type: 'SET_UNLOCK_ALL'; enabled: boolean }
  | { type: 'SET_SOUND'; enabled: boolean }
  | { type: 'SET_VOICE'; enabled: boolean }
  | { type: 'UNLOCK_PET'; petId: string }
  | { type: 'UNLOCK_FURNITURE'; furnitureId: string }
  | { type: 'UPDATE_TREEHOUSE_LAYOUT'; layout: TreehousePlacement[] }
  | { type: 'RESET_PROGRESS' };

export function isIslandUnlocked(state: ProgressState, islandId: IslandId): boolean {
  if (islandId === 'fruit-meadow' || state.parentUnlockAll) return true;
  return state.totalStars >= ISLAND_2_STAR_THRESHOLD;
}

export function isSillyModeAvailable(state: ProgressState, islandId: IslandId): boolean {
  return state.parentUnlockAll || state.completedTrainIslands.includes(islandId);
}

export function progressReducer(
  state: ProgressState,
  action: ProgressAction
): ProgressState {
  switch (action.type) {
    case 'SET_TIER':
      return { ...state, selectedTier: action.tier };
    case 'ADD_STARS':
      return { ...state, totalStars: Math.max(0, state.totalStars + action.amount) };
    case 'RECORD_WORD_RESULT': {
      const prev = state.wordMastery[action.wordId] ?? createInitialMastery(action.wordId);
      const nextRecord = recordAnswer(prev, {
        isCorrect: action.isCorrect,
        firstTry: action.firstTry,
        assisted: action.assisted,
        gameKind: action.gameKind,
        tier: state.selectedTier,
        skillTag: action.skillTag,
        nowMs: action.nowMs ?? Date.now(),
      });
      const unlockedStickers =
        action.isCorrect && !state.unlockedStickers.includes(action.wordId)
          ? [...state.unlockedStickers, action.wordId]
          : state.unlockedStickers;
      return {
        ...state,
        wordMastery: { ...state.wordMastery, [action.wordId]: nextRecord },
        unlockedStickers,
      };
    }
    case 'COMPLETE_WORD_TRAIN': {
      const completed = state.completedTrainIslands.includes(action.islandId)
        ? state.completedTrainIslands
        : [...state.completedTrainIslands, action.islandId];
      return { ...state, completedTrainIslands: completed };
    }
    case 'SET_SILLY_MODE':
      return { ...state, sillyModeEnabled: action.enabled };
    case 'SET_UNLOCK_ALL':
      return { ...state, parentUnlockAll: action.enabled };
    case 'SET_SOUND':
      return { ...state, soundEnabled: action.enabled };
    case 'SET_VOICE':
      return { ...state, voiceEnabled: action.enabled };
    case 'UNLOCK_PET': {
      if (state.unlockedPets.includes(action.petId)) return state;
      const placed = state.treehouseLayout.some((p) => p.itemId === action.petId)
        ? state.treehouseLayout
        : [...state.treehouseLayout, { itemId: action.petId, kind: 'pet' as const, x: 0.45, y: 0.72 }];
      return {
        ...state,
        unlockedPets: [...state.unlockedPets, action.petId],
        treehouseLayout: placed,
      };
    }
    case 'UNLOCK_FURNITURE': {
      if (state.unlockedFurniture.includes(action.furnitureId)) return state;
      const placed = state.treehouseLayout.some((p) => p.itemId === action.furnitureId)
        ? state.treehouseLayout
        : [...state.treehouseLayout, { itemId: action.furnitureId, kind: 'furniture' as const, x: 0.25, y: 0.74 }];
      return {
        ...state,
        unlockedFurniture: [...state.unlockedFurniture, action.furnitureId],
        treehouseLayout: placed,
      };
    }
    case 'UPDATE_TREEHOUSE_LAYOUT':
      return { ...state, treehouseLayout: action.layout };
    case 'RESET_PROGRESS':
      return createDefaultProgressState();
  }
}
```

Create `src/state/GameContext.tsx`:
```tsx
import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';
import {
  loadProgressState,
  saveProgressState,
  type ProgressState,
} from '../core/storage/progressStore';
import { progressReducer, type ProgressAction } from './progressReducer';

interface GameContextValue {
  state: ProgressState;
  dispatch: Dispatch<ProgressAction>;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(progressReducer, undefined, () => loadProgressState());

  useEffect(() => {
    saveProgressState(state);
  }, [state]);

  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `pnpm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/curriculum/leitnerScheduler.ts src/curriculum/wordTrainValidator.ts src/core/storage/progressStore.ts src/state src/curriculum/__tests__/leitnerAndValidator.test.ts
git commit -m "feat: add Leitner scheduler, WordTrain validator, and progress persistence"
```

---

### Task 4: Offline-First `VoiceEngine`, `SfxEngine`, and Audio Generator Script

**Files:**
- Create: `src/core/audio/sfxEngine.ts`
- Create: `src/core/audio/voiceEngine.ts`
- Create: `tool/generate-audio.mjs`
- Test: `src/core/audio/__tests__/voiceEngine.test.ts`

**Interfaces:**
- Produces:
  - `SfxKind` (`'pop' | 'chime' | 'boing' | 'whistle' | 'fanfare' | 'burp' | 'tap'`)
  - `sfxEngine.play(kind)`, `sfxEngine.setEnabled(enabled)`, `sfxEngine.unlock()`
  - `voiceEngine.unlock()`, `voiceEngine.setEnabled(enabled)`, `voiceEngine.speakWord(audioKey, fallbackText)`, `voiceEngine.speakSequence(audioKeys, fallbackText)`, `voiceEngine.speakText(text)`, `voiceEngine.stop()`

- [ ] **Step 1: Write failing test for `VoiceEngine`**

Create `src/core/audio/__tests__/voiceEngine.test.ts`:
```ts
import { describe, expect, it, vi } from 'vitest';
import { VoiceEngine } from '../voiceEngine';

describe('VoiceEngine', () => {
  it('falls back to speechSynthesis when clip playback fails', async () => {
    const spoken: string[] = [];
    const engine = new VoiceEngine({
      playClip: vi.fn().mockRejectedValue(new Error('missing clip')),
      speakTts: (text) => {
        spoken.push(text);
      },
      cancelTts: () => {},
    });

    await engine.speakWord('apple', 'apple');
    expect(spoken).toEqual(['apple']);
  });

  it('plays sequential audio clips without invoking TTS when clips succeed', async () => {
    const played: string[] = [];
    const speakTts = vi.fn();
    const engine = new VoiceEngine({
      playClip: async (key) => {
        played.push(key);
      },
      speakTts,
      cancelTts: () => {},
    });

    await engine.speakSequence(['the_cat', 'is_sleeping', 'on_the_bed'], 'The cat is sleeping on the bed!');
    expect(played).toEqual(['the_cat', 'is_sleeping', 'on_the_bed']);
    expect(speakTts).not.toHaveBeenCalled();
  });

  it('does not speak when disabled', async () => {
    const speakTts = vi.fn();
    const engine = new VoiceEngine({
      playClip: vi.fn(),
      speakTts,
      cancelTts: () => {},
    });
    engine.setEnabled(false);
    await engine.speakText('Hello');
    expect(speakTts).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test src/core/audio/__tests__/voiceEngine.test.ts`
Expected: FAIL (`Cannot find module '../voiceEngine'`).

- [ ] **Step 3: Implement `sfxEngine.ts`, `voiceEngine.ts`, and `tool/generate-audio.mjs`**

Create `src/core/audio/sfxEngine.ts`:
```ts
export type SfxKind = 'pop' | 'chime' | 'boing' | 'whistle' | 'fanfare' | 'burp' | 'tap';

export class SfxEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  unlock() {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
  }

  play(kind: SfxKind) {
    if (!this.enabled) return;
    this.unlock();
    const ctx = this.ctx;
    if (!ctx) return;

    const now = ctx.currentTime;
    const playTone = (freqStart: number, freqEnd: number, dur: number, type: OscillatorType, delay = 0, gainMax = 0.14) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now + delay);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + delay + dur);
      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.linearRampToValueAtTime(gainMax, now + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    };

    switch (kind) {
      case 'tap':
        playTone(520, 620, 0.07, 'sine');
        break;
      case 'pop':
        playTone(380, 920, 0.11, 'sine');
        break;
      case 'chime':
        playTone(523.25, 659.25, 0.14, 'triangle', 0);
        playTone(783.99, 1046.5, 0.2, 'triangle', 0.09);
        break;
      case 'boing':
        playTone(220, 440, 0.18, 'sine');
        playTone(440, 180, 0.18, 'sine', 0.12);
        break;
      case 'whistle':
        playTone(660, 880, 0.2, 'triangle', 0);
        playTone(784, 1046, 0.25, 'triangle', 0.18);
        break;
      case 'fanfare':
        playTone(523.25, 523.25, 0.12, 'triangle', 0);
        playTone(659.25, 659.25, 0.12, 'triangle', 0.12);
        playTone(783.99, 1046.5, 0.35, 'triangle', 0.24);
        break;
      case 'burp':
        playTone(150, 85, 0.24, 'sawtooth', 0, 0.08);
        break;
    }
  }
}

export const sfxEngine = new SfxEngine();
```

Create `src/core/audio/voiceEngine.ts`:
```ts
export interface VoiceBackend {
  playClip: (audioKey: string, isCancelled: () => boolean) => Promise<void>;
  speakTts: (text: string) => void;
  cancelTts: () => void;
}

function defaultPlayClip(audioKey: string, isCancelled: () => boolean): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof Audio === 'undefined') {
      reject(new Error('Audio API unavailable'));
      return;
    }
    const audio = new Audio(`/audio/en/${audioKey}.m4a`);
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      audio.pause();
      if (ok) resolve();
      else reject(new Error(`Clip failed: ${audioKey}`));
    };
    const timer = window.setInterval(() => {
      if (isCancelled()) {
        window.clearInterval(timer);
        finish(true);
      }
    }, 50);
    audio.onended = () => {
      window.clearInterval(timer);
      finish(true);
    };
    audio.onerror = () => {
      window.clearInterval(timer);
      finish(false);
    };
    audio.play().catch(() => {
      window.clearInterval(timer);
      finish(false);
    });
  });
}

function defaultSpeakTts(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = 0.88;
    utter.pitch = 1.12;
    window.speechSynthesis.speak(utter);
  } catch {
    // Graceful silent fallback
  }
}

function defaultCancelTts() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

export class VoiceEngine {
  private backend: VoiceBackend;
  private enabled = true;
  private generation = 0;

  constructor(backend?: VoiceBackend) {
    this.backend = backend ?? {
      playClip: defaultPlayClip,
      speakTts: defaultSpeakTts,
      cancelTts: defaultCancelTts,
    };
  }

  unlock() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.getVoices();
      } catch {
        // Ignore
      }
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) this.stop();
  }

  stop() {
    this.generation += 1;
    this.backend.cancelTts();
  }

  async speakWord(audioKey: string, fallbackText: string): Promise<void> {
    return this.speakSequence([audioKey], fallbackText);
  }

  async speakSequence(audioKeys: string[], fallbackText: string): Promise<void> {
    if (!this.enabled) return;
    const token = ++this.generation;
    const isCancelled = () => token !== this.generation || !this.enabled;
    this.backend.cancelTts();

    try {
      for (const key of audioKeys) {
        if (isCancelled()) return;
        await this.backend.playClip(key, isCancelled);
      }
    } catch {
      if (!isCancelled()) {
        this.backend.speakTts(fallbackText);
      }
    }
  }

  async speakText(text: string): Promise<void> {
    if (!this.enabled) return;
    this.generation += 1;
    this.backend.speakTts(text);
  }
}

export const voiceEngine = new VoiceEngine();
```

Create `tool/generate-audio.mjs`:
```js
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve(process.cwd(), 'public/audio/en');
fs.mkdirSync(OUT_DIR, { recursive: true });

const CLIPS = {
  apple: 'apple',
  banana: 'banana',
  orange: 'orange',
  pear: 'pear',
  grape: 'grape',
  peach: 'peach',
  lemon: 'lemon',
  melon: 'melon',
  cherry: 'cherry',
  plum: 'plum',
  mango: 'mango',
  berry: 'berry',
  kiwi: 'kiwi',
  fig: 'fig',
  lime: 'lime',
  red: 'red',
  yellow: 'yellow',
  green: 'green',
  purple: 'purple',
  pink: 'pink',
  big: 'big',
  small: 'small',
  one: 'one',
  two: 'two',
  three: 'three',
  four: 'four',
  five: 'five',
  eat: 'eat',
  wash: 'wash',
  pick: 'pick',
  cat: 'cat',
  dog: 'dog',
  frog: 'frog',
  bird: 'bird',
  rabbit: 'rabbit',
  elephant: 'elephant',
  fox: 'fox',
  owl: 'owl',
  duck: 'duck',
  fish: 'fish',
  bed: 'bed',
  chair: 'chair',
  box: 'box',
  table: 'table',
  sofa: 'sofa',
  cup: 'cup',
  hat: 'hat',
  lamp: 'lamp',
  rug: 'rug',
  book: 'book',
  clock: 'clock',
  shoe: 'shoe',
  in: 'in',
  on: 'on',
  under: 'under',
  sleep: 'sleep',
  jump: 'jump',
  sit: 'sit',
  run: 'run',
  play: 'play',
  the_monkey: 'The monkey',
  two_monkeys: 'Two monkeys',
  the_apple: 'The apple',
  the_apples: 'The apples',
  eats: 'eats',
  ate: 'ate',
  is: 'is',
  are: 'are',
  a_red_apple: 'a red apple',
  a_yellow_banana: 'a yellow banana',
  a_green_pear: 'a green pear',
  the_cat: 'The cat',
  the_cats: 'The cats',
  the_frog: 'The frog',
  the_elephant: 'The elephant',
  is_sleeping: 'is sleeping',
  are_sleeping: 'are sleeping',
  is_jumping: 'is jumping',
  played: 'played',
  on_the_bed: 'on the bed',
  under_the_chair: 'under the chair',
  in_the_box: 'in the box',
  in_the_cup: 'in the cup',
  the_fox: 'Pip the fox',
  the_dino: 'Bobo the dino',
  the_owl: 'Lulu the owl',
  blue_bed: "It's a blue bed",
  cozy_chair: "It's a cozy chair",
  star_lamp: "It's a star lamp",
  cloud_sofa: "It's a cloud sofa",
  oak_table: "It's an oak table",
  rainbow_rug: "It's a rainbow rug",
};

for (const [key, spoken] of Object.entries(CLIPS)) {
  const aiffPath = path.join(OUT_DIR, `${key}.aiff`);
  const m4aPath = path.join(OUT_DIR, `${key}.m4a`);
  execFileSync('say', ['-v', 'Samantha', '-r', '165', '-o', aiffPath, spoken]);
  execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', aiffPath, m4aPath]);
  fs.unlinkSync(aiffPath);
}

console.log(`Generated ${Object.keys(CLIPS).length} English audio clips in ${OUT_DIR}`);
```

- [ ] **Step 4: Run tests**

Run: `pnpm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/core/audio tool/generate-audio.mjs
git commit -m "feat: add offline-first VoiceEngine, SfxEngine, and macOS audio generator"
```

---

### Task 5: Storybook SVG Art, Pointer Drag Hook & Shared Kid-Friendly Widgets

**Files:**
- Create: `src/shared/art/WordIllustration.tsx`
- Create: `src/shared/hooks/usePointerDrag.ts`
- Create: `src/shared/components/AnimatedHandHint.tsx`
- Create: `src/shared/components/StorybookButton.tsx`
- Create: `src/shared/components/StarBurstOverlay.tsx`
- Create: `src/shared/components/WarmIntroCard.tsx`
- Test: `src/shared/__tests__/dragAndShared.test.tsx`

**Interfaces:**
- Produces:
  - `WordIllustration({ wordId, size?, silhouette?, className? })`
  - `CharacterIllustration({ id, mood?, size? })` (`'monster' | 'fox' | 'dino' | 'owl' | 'monkey' | 'cat' | 'frog' | 'elephant'`, `mood`: `'happy' | 'idle' | 'silly' | 'burp'`)
  - `clampNormalized(x: number, y: number, margin?: number): { x: number; y: number }`
  - `usePointerDrag({ onDragStart?, onDragMove?, onDragEnd? })`
  - `AnimatedHandHint({ visible }: { visible: boolean })`
  - `StorybookButton`, `StarBurstOverlay`, `WarmIntroCard`

- [ ] **Step 1: Write failing tests for `clampNormalized` and `WordIllustration`**

Create `src/shared/__tests__/dragAndShared.test.tsx`:
```tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { clampNormalized } from '../hooks/usePointerDrag';
import { WordIllustration } from '../art/WordIllustration';
import { getAllWords } from '../../curriculum/curriculumRepository';

describe('clampNormalized', () => {
  it('clamps coordinates inside safe margin bounds', () => {
    expect(clampNormalized(-0.2, 1.5, 0.08)).toEqual({ x: 0.08, y: 0.92 });
    expect(clampNormalized(0.5, 0.6, 0.08)).toEqual({ x: 0.5, y: 0.6 });
  });
});

describe('WordIllustration', () => {
  it('renders an SVG illustration for every word in the 60-word curriculum', () => {
    for (const word of getAllWords()) {
      const { unmount } = render(<WordIllustration wordId={word.id} />);
      expect(screen.getByTestId(`art-${word.id}`)).toBeInTheDocument();
      unmount();
    }
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test src/shared/__tests__/dragAndShared.test.tsx`
Expected: FAIL (`Cannot find module '../hooks/usePointerDrag'`).

- [ ] **Step 3: Implement `WordIllustration.tsx`, `usePointerDrag.ts`, and shared UI components**

Create `src/shared/art/WordIllustration.tsx`:
- Renders crisp, warm-pastel storybook SVG art tailored by `wordId` (distinct shapes for fruits, animals, furniture, objects, colors swatches, size arrows, numeric badges, action icons, and preposition scenes — zero text labels inside tier-1-safe art, optional `silhouette` mode applying `brightness-0 opacity-25`).
- Includes `CharacterIllustration` with expressions (`happy`, `idle`, `silly`, `burp`) for the monster and animal actors.

```tsx
import type { ReactNode } from 'react';

export function WordIllustration({
  wordId,
  size = 76,
  silhouette = false,
  className = '',
}: {
  wordId: string;
  size?: number;
  silhouette?: boolean;
  className?: string;
}) {
  const renderShape = (): ReactNode => {
    switch (wordId) {
      case 'apple':
        return (
          <g>
            <path d="M50 28 C34 24 22 38 24 58 C26 78 40 86 50 82 C60 86 74 78 76 58 C78 38 66 24 50 28 Z" fill="#FF6B6B" stroke="#382C4E" strokeWidth="3.5" />
            <path d="M50 28 Q52 16 58 14" fill="none" stroke="#6B4423" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="60" cy="20" rx="9" ry="5" transform="rotate(-25 60 20)" fill="#69DB7C" stroke="#382C4E" strokeWidth="2.5" />
            <circle cx="38" cy="44" r="5" fill="#FFA8A8" opacity="0.7" />
          </g>
        );
      case 'banana':
        return (
          <path d="M24 68 C36 78 68 72 78 32 C80 26 72 24 68 30 C58 54 40 60 26 58 C20 58 18 64 24 68 Z" fill="#FFD166" stroke="#382C4E" strokeWidth="3.5" />
        );
      case 'orange':
        return (
          <g>
            <circle cx="50" cy="54" r="26" fill="#FFA94D" stroke="#382C4E" strokeWidth="3.5" />
            <ellipse cx="56" cy="24" rx="8" ry="4" fill="#69DB7C" stroke="#382C4E" strokeWidth="2.5" />
            <circle cx="40" cy="46" r="2" fill="#382C4E" opacity="0.3" />
            <circle cx="60" cy="60" r="2" fill="#382C4E" opacity="0.3" />
          </g>
        );
      case 'pear':
        return (
          <g>
            <path d="M50 24 C40 24 38 38 34 48 C26 58 28 80 50 82 C72 80 74 58 66 48 C62 38 60 24 50 24 Z" fill="#B5E48C" stroke="#382C4E" strokeWidth="3.5" />
            <path d="M50 24 L52 14" stroke="#6B4423" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'grape':
        return (
          <g fill="#B197FC" stroke="#382C4E" strokeWidth="3">
            <circle cx="40" cy="42" r="10" />
            <circle cx="60" cy="42" r="10" />
            <circle cx="50" cy="56" r="10" />
            <circle cx="38" cy="64" r="9" />
            <circle cx="62" cy="64" r="9" />
            <circle cx="50" cy="76" r="9" />
          </g>
        );
      case 'cat':
        return (
          <g>
            <polygon points="28,42 32,20 46,34" fill="#FFB703" stroke="#382C4E" strokeWidth="3" />
            <polygon points="72,42 68,20 54,34" fill="#FFB703" stroke="#382C4E" strokeWidth="3" />
            <circle cx="50" cy="56" r="24" fill="#FFD166" stroke="#382C4E" strokeWidth="3.5" />
            <circle cx="41" cy="52" r="3.5" fill="#382C4E" />
            <circle cx="59" cy="52" r="3.5" fill="#382C4E" />
            <polygon points="47,59 53,59 50,63" fill="#FF8A7A" />
            <path d="M44 66 Q50 71 56 66" fill="none" stroke="#382C4E" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      case 'dog':
        return (
          <g>
            <ellipse cx="26" cy="52" rx="9" ry="18" fill="#B08968" stroke="#382C4E" strokeWidth="3" />
            <ellipse cx="74" cy="52" rx="9" ry="18" fill="#B08968" stroke="#382C4E" strokeWidth="3" />
            <circle cx="50" cy="54" r="23" fill="#E6CCB2" stroke="#382C4E" strokeWidth="3.5" />
            <circle cx="41" cy="49" r="3.5" fill="#382C4E" />
            <circle cx="59" cy="49" r="3.5" fill="#382C4E" />
            <ellipse cx="50" cy="58" rx="6" ry="4" fill="#382C4E" />
          </g>
        );
      case 'frog':
        return (
          <g>
            <circle cx="36" cy="36" r="10" fill="#80ED99" stroke="#382C4E" strokeWidth="3" />
            <circle cx="64" cy="36" r="10" fill="#80ED99" stroke="#382C4E" strokeWidth="3" />
            <ellipse cx="50" cy="58" rx="26" ry="20" fill="#70E000" stroke="#382C4E" strokeWidth="3.5" />
            <circle cx="36" cy="36" r="4" fill="#382C4E" />
            <circle cx="64" cy="36" r="4" fill="#382C4E" />
            <path d="M38 62 Q50 70 62 62" fill="none" stroke="#382C4E" strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      case 'bed':
        return (
          <g>
            <rect x="16" y="48" width="68" height="22" rx="6" fill="#74C0FC" stroke="#382C4E" strokeWidth="3.5" />
            <rect x="16" y="34" width="12" height="44" rx="4" fill="#DDA15E" stroke="#382C4E" strokeWidth="3" />
            <rect x="74" y="44" width="10" height="34" rx="4" fill="#DDA15E" stroke="#382C4E" strokeWidth="3" />
            <rect x="30" y="40" width="18" height="10" rx="4" fill="#FFFFFF" stroke="#382C4E" strokeWidth="2.5" />
          </g>
        );
      case 'chair':
        return (
          <g>
            <rect x="30" y="22" width="40" height="28" rx="6" fill="#F4A261" stroke="#382C4E" strokeWidth="3.5" />
            <rect x="26" y="50" width="48" height="12" rx="5" fill="#E76F51" stroke="#382C4E" strokeWidth="3.5" />
            <line x1="32" y1="62" x2="32" y2="82" stroke="#382C4E" strokeWidth="4" strokeLinecap="round" />
            <line x1="68" y1="62" x2="68" y2="82" stroke="#382C4E" strokeWidth="4" strokeLinecap="round" />
          </g>
        );
      case 'box':
        return (
          <g>
            <rect x="22" y="34" width="56" height="44" rx="6" fill="#E9C46A" stroke="#382C4E" strokeWidth="3.5" />
            <line x1="22" y1="48" x2="78" y2="48" stroke="#382C4E" strokeWidth="3" />
            <line x1="50" y1="34" x2="50" y2="78" stroke="#382C4E" strokeWidth="3" />
          </g>
        );
      case 'cup':
        return (
          <g>
            <path d="M28 34 L70 34 L64 76 Q50 82 34 76 Z" fill="#A5D8FF" stroke="#382C4E" strokeWidth="3.5" />
            <path d="M68 42 C82 42 82 64 66 64" fill="none" stroke="#382C4E" strokeWidth="4" />
          </g>
        );
      case 'hat':
        return (
          <g>
            <path d="M32 58 L38 28 Q50 22 62 28 L68 58 Z" fill="#FF6B6B" stroke="#382C4E" strokeWidth="3.5" />
            <ellipse cx="50" cy="60" rx="34" ry="9" fill="#FF8787" stroke="#382C4E" strokeWidth="3.5" />
          </g>
        );
      default: {
        const palette: Record<string, string> = {
          peach: '#FFADAD',
          lemon: '#FFE066',
          melon: '#8CE99A',
          cherry: '#FA5252',
          plum: '#9775FA',
          mango: '#FFC078',
          berry: '#F06595',
          kiwi: '#94D82D',
          fig: '#845EF7',
          lime: '#69DB7C',
          red: '#FF6B6B',
          yellow: '#FFD166',
          green: '#69DB7C',
          purple: '#B197FC',
          pink: '#FAA2C1',
          big: '#74C0FC',
          small: '#A5D8FF',
          one: '#FFE066',
          two: '#FFD43B',
          three: '#FCC419',
          four: '#FFA94D',
          five: '#FF922B',
          eat: '#FF8787',
          wash: '#74C0FC',
          pick: '#8CE99A',
          bird: '#4CC9F0',
          rabbit: '#F8EDEB',
          elephant: '#ADB5BD',
          fox: '#F77F00',
          owl: '#B08968',
          duck: '#FFD166',
          fish: '#48CAE4',
          table: '#DDA15E',
          sofa: '#FF8A7A',
          lamp: '#FFE066',
          rug: '#B197FC',
          book: '#69DB7C',
          clock: '#FFA94D',
          shoe: '#845EF7',
          in: '#74C0FC',
          on: '#69DB7C',
          under: '#FF8A7A',
          sleep: '#B197FC',
          jump: '#FFD166',
          sit: '#8CE99A',
          run: '#FF8787',
          play: '#4CC9F0',
        };
        const fill = palette[wordId] ?? '#FFD166';
        return (
          <g>
            <circle cx="50" cy="50" r="30" fill={fill} stroke="#382C4E" strokeWidth="3.5" />
            <circle cx="40" cy="40" r="7" fill="#FFFFFF" opacity="0.45" />
          </g>
        );
      }
    }
  };

  return (
    <svg
      data-testid={`art-${wordId}`}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`${silhouette ? 'brightness-0 opacity-25' : ''} ${className}`}
    >
      {renderShape()}
    </svg>
  );
}

export function CharacterIllustration({
  id,
  mood = 'idle',
  size = 120,
}: {
  id: string;
  mood?: 'happy' | 'idle' | 'silly' | 'burp';
  size?: number;
}) {
  const bodyColor =
    id === 'monster'
      ? '#74C0FC'
      : id === 'pet-fox' || id === 'fox'
      ? '#FF922B'
      : id === 'pet-dino' || id === 'dino'
      ? '#69DB7C'
      : id === 'pet-owl' || id === 'owl'
      ? '#B197FC'
      : id === 'elephant'
      ? '#ADB5BD'
      : '#FFD166';

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" data-testid={`char-${id}`}>
      <ellipse cx="60" cy="68" rx="38" ry="36" fill={bodyColor} stroke="#382C4E" strokeWidth="4" />
      <circle cx="45" cy="54" r="7" fill="#FFFFFF" stroke="#382C4E" strokeWidth="2.5" />
      <circle cx="75" cy="54" r="7" fill="#FFFFFF" stroke="#382C4E" strokeWidth="2.5" />
      <circle cx="46" cy="54" r="3.5" fill="#382C4E" />
      <circle cx="76" cy="54" r="3.5" fill="#382C4E" />
      {mood === 'happy' && (
        <path d="M44 74 Q60 90 76 74" fill="#FF8A7A" stroke="#382C4E" strokeWidth="3.5" strokeLinecap="round" />
      )}
      {mood === 'idle' && (
        <path d="M46 76 Q60 84 74 76" fill="none" stroke="#382C4E" strokeWidth="3.5" strokeLinecap="round" />
      )}
      {mood === 'burp' && (
        <>
          <circle cx="60" cy="78" r="9" fill="#FF8A7A" stroke="#382C4E" strokeWidth="3" />
          <circle cx="88" cy="40" r="6" fill="#BDE6F9" stroke="#382C4E" strokeWidth="2" />
        </>
      )}
      {mood === 'silly' && (
        <>
          <path d="M45 75 Q60 88 75 75" fill="none" stroke="#382C4E" strokeWidth="3.5" />
          <ellipse cx="60" cy="83" rx="6" ry="8" fill="#FF6B6B" stroke="#382C4E" strokeWidth="2" />
        </>
      )}
    </svg>
  );
}
```

Create `src/shared/hooks/usePointerDrag.ts`:
```ts
import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

export interface DragPosition {
  x: number;
  y: number;
}

export function clampNormalized(x: number, y: number, margin = 0.08): DragPosition {
  return {
    x: Math.min(1 - margin, Math.max(margin, x)),
    y: Math.min(1 - margin, Math.max(margin, y)),
  };
}

export function usePointerDrag({
  onDragEnd,
}: {
  onDragEnd?: (clientX: number, clientY: number) => void;
}) {
  const [offset, setOffset] = useState<DragPosition>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const startRef = useRef<{ pointerId: number; x: number; y: number } | null>(null);

  const handlers = {
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      startRef.current = { pointerId: e.pointerId, x: e.clientX, y: e.clientY };
      setIsDragging(true);
    },
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
      if (!startRef.current || startRef.current.pointerId !== e.pointerId) return;
      setOffset({
        x: e.clientX - startRef.current.x,
        y: e.clientY - startRef.current.y,
      });
    },
    onPointerUp: (e: ReactPointerEvent<HTMLElement>) => {
      if (!startRef.current || startRef.current.pointerId !== e.pointerId) return;
      startRef.current = null;
      setIsDragging(false);
      setOffset({ x: 0, y: 0 });
      onDragEnd?.(e.clientX, e.clientY);
    },
    onPointerCancel: () => {
      startRef.current = null;
      setIsDragging(false);
      setOffset({ x: 0, y: 0 });
    },
  };

  return { offset, isDragging, handlers };
}
```

Create `src/shared/components/AnimatedHandHint.tsx`:
```tsx
export function AnimatedHandHint({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <div
      data-testid="animated-hand-hint"
      className="pointer-events-none select-none animate-hand-guide drop-shadow-md"
      aria-hidden="true"
    >
      <svg width="56" height="56" viewBox="0 0 64 64">
        <circle cx="24" cy="22" r="14" fill="#FFD166" opacity="0.55" />
        <path
          d="M24 14 C24 10 30 10 30 14 L30 30 L34 28 C37 27 40 29 40 32 L40 34 C43 33 46 35 46 38 L46 46 C46 54 39 58 31 58 C23 58 18 52 16 44 L13 35 C12 31 16 29 19 32 L24 37 Z"
          fill="#FFFFFF"
          stroke="#382C4E"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
```

Create `src/shared/components/StorybookButton.tsx`:
```tsx
import type { ReactNode } from 'react';
import { useDeviceClass } from '../../core/layout/SafePlayStage';
import { sfxEngine } from '../../core/audio/sfxEngine';

export function StorybookButton({
  children,
  onClick,
  color = '#FFD166',
  className = '',
  disabled = false,
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  color?: string;
  className?: string;
  disabled?: boolean;
  ariaLabel?: string;
}) {
  const device = useDeviceClass();
  const minSizeClass = device === 'expanded' ? 'min-h-[72px] min-w-[72px]' : 'min-h-[56px] min-w-[56px]';

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={() => {
        sfxEngine.play('tap');
        onClick?.();
      }}
      style={{ backgroundColor: color }}
      className={`${minSizeClass} px-5 py-2.5 rounded-3xl border-[3px] border-[#382C4E] shadow-[0_5px_0_#382C4E] active:translate-y-1 active:shadow-[0_2px_0_#382C4E] font-extrabold text-[#382C4E] transition-transform flex items-center justify-center gap-2 disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}
```

Create `src/shared/components/StarBurstOverlay.tsx`:
```tsx
import { StorybookButton } from './StorybookButton';

export function StarBurstOverlay({
  starsEarned,
  onContinue,
}: {
  starsEarned: number;
  onContinue: () => void;
}) {
  return (
    <div
      data-testid="round-summary"
      className="absolute inset-0 z-40 bg-[#382C4E]/45 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-[#FFF9EC] border-4 border-[#382C4E] rounded-[36px] px-10 py-8 shadow-xl flex flex-col items-center gap-5 max-w-md w-full">
        <div className="flex gap-3">
          {Array.from({ length: starsEarned }).map((_, idx) => (
            <span key={idx} className="text-5xl animate-gentle-bounce">
              ⭐
            </span>
          ))}
        </div>
        <div className="text-3xl font-black text-[#382C4E]">Great Job!</div>
        <StorybookButton color="#69DB7C" onClick={onContinue}>
          <span className="text-xl">Back to Map</span>
        </StorybookButton>
      </div>
    </div>
  );
}
```

Create `src/shared/components/WarmIntroCard.tsx`:
```tsx
import { useEffect } from 'react';
import { WordIllustration } from '../art/WordIllustration';
import { StorybookButton } from './StorybookButton';
import { voiceEngine } from '../../core/audio/voiceEngine';
import type { WordItem } from '../../curriculum/types';

export function WarmIntroCard({
  word,
  onReady,
}: {
  word: WordItem;
  onReady: () => void;
}) {
  useEffect(() => {
    void voiceEngine.speakWord(word.audioKey, word.word);
  }, [word]);

  return (
    <div
      data-testid="warm-intro-card"
      className="absolute inset-0 z-30 bg-[#FFF9EC]/95 flex flex-col items-center justify-center gap-4 p-4"
    >
      <div className="bg-white border-4 border-[#382C4E] rounded-[36px] px-10 py-6 shadow-xl flex flex-col items-center gap-3">
        <span className="text-sm font-black uppercase tracking-wider text-[#FF8A7A]">Say Hi!</span>
        <WordIllustration wordId={word.id} size={110} />
        <div className="text-3xl font-black">{word.word}</div>
        <div className="flex gap-3">
          <StorybookButton
            color="#BDE6F9"
            onClick={() => void voiceEngine.speakWord(word.audioKey, word.word)}
          >
            <span>🔊</span>
          </StorybookButton>
          <StorybookButton color="#69DB7C" onClick={onReady}>
            <span data-testid="warm-intro-go" className="text-xl">
              Let's Play!
            </span>
          </StorybookButton>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run tests**

Run: `pnpm test`
Expected: PASS (all 60 word SVGs render cleanly).

- [ ] **Step 5: Commit**

```bash
git add src/shared
git commit -m "feat: add storybook SVG art, pointer drag hook, and shared kid UI widgets"
```

---

### Task 6: `HomeMapScreen`, `ParentGateModal`, `StickerBookScreen`, and App Navigation

**Files:**
- Create: `src/features/parentGate/ParentGateModal.tsx`
- Create: `src/features/stickerBook/StickerBookScreen.tsx`
- Create: `src/features/homeMap/HomeMapScreen.tsx`
- Modify: `src/App.tsx`
- Test: `src/features/__tests__/homeAndParentGate.test.tsx`

**Interfaces:**
- Produces:
  - `AppRoute` (`{ name: 'home' } | { name: 'feed-monster'; islandId: IslandId } | { name: 'word-train'; islandId: IslandId } | { name: 'bubble-pop'; islandId: IslandId } | { name: 'treehouse' } | { name: 'sticker-book' }`)
  - `ParentGateModal({ open, onClose })`
  - `HomeMapScreen({ onNavigate })`
  - `StickerBookScreen({ onBack })`

- [ ] **Step 1: Write failing tests for HomeMap, ParentGate arithmetic unlock, tier switching, and StickerBook**

Create `src/features/__tests__/homeAndParentGate.test.tsx`:
```tsx
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { GameProvider } from '../../state/GameContext';
import { HomeMapScreen } from '../homeMap/HomeMapScreen';
import { ParentGateModal } from '../parentGate/ParentGateModal';
import { StickerBookScreen } from '../stickerBook/StickerBookScreen';

describe('HomeMap & ParentGate', () => {
  it('opens ParentGate via math gate, switches tier, and unlocks Island 2', () => {
    window.localStorage.clear();
    render(
      <GameProvider>
        <HomeMapScreen onNavigate={() => {}} />
      </GameProvider>
    );

    expect(screen.getByTestId('island-lock-cozy-home')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('parent-gate-button'));
    expect(screen.getByTestId('parent-math-challenge')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('math-option-7'));
    expect(screen.getByText('Level 2')).toBeInTheDocument();
    expect(screen.getByTestId('parent-mastery-summary')).toHaveTextContent('Mastered: 0 / 60');

    fireEvent.click(screen.getByText('Level 2'));
    fireEvent.click(screen.getByTestId('unlock-all-toggle'));
    fireEvent.click(screen.getByTestId('close-parent-gate'));

    expect(screen.queryByTestId('island-lock-cozy-home')).not.toBeInTheDocument();
    expect(screen.getByTestId('hud-mastered-count')).toHaveTextContent('0 / 60');
  });

  it('shows locked silhouettes, mastered counter, and filters in StickerBookScreen', () => {
    render(
      <GameProvider>
        <StickerBookScreen onBack={() => {}} />
      </GameProvider>
    );
    expect(screen.getByText('Word Stickers')).toBeInTheDocument();
    expect(screen.getByTestId('sticker-mastered-count')).toHaveTextContent('0 / 60');
    expect(screen.getByTestId('art-apple')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test src/features/__tests__/homeAndParentGate.test.tsx`
Expected: FAIL (missing modules).

- [ ] **Step 3: Implement `ParentGateModal.tsx`, `StickerBookScreen.tsx`, `HomeMapScreen.tsx`, and update `App.tsx`**

Create `src/features/parentGate/ParentGateModal.tsx`:
```tsx
import { useState } from 'react';
import { getAllWords } from '../../curriculum/curriculumRepository';
import { getMasteryStats } from '../../curriculum/leitnerScheduler';
import { useGame } from '../../state/GameContext';
import { StorybookButton } from '../../shared/components/StorybookButton';
import { sfxEngine } from '../../core/audio/sfxEngine';
import { voiceEngine } from '../../core/audio/voiceEngine';

export function ParentGateModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, dispatch } = useGame();
  const [verified, setVerified] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const stats = getMasteryStats(getAllWords(), state.wordMastery, Date.now());

  const handleClose = () => {
    setVerified(false);
    setConfirmReset(false);
    onClose();
  };

  return (
    <div className="absolute inset-0 z-50 bg-[#382C4E]/50 flex items-center justify-center p-4">
      <div className="bg-[#FFF9EC] border-4 border-[#382C4E] rounded-[32px] p-6 w-full max-w-lg shadow-2xl flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black">Parents</h2>
          <StorybookButton color="#FFE066" ariaLabel="Close Parents" onClick={handleClose}>
            <span data-testid="close-parent-gate">✕</span>
          </StorybookButton>
        </div>

        {!verified ? (
          <div data-testid="parent-math-challenge" className="flex flex-col items-center gap-4 py-3">
            <div className="text-3xl font-black">3 + 4 = ?</div>
            <div className="flex gap-3">
              {[5, 7, 9].map((num) => (
                <StorybookButton
                  key={num}
                  color="#BDE6F9"
                  onClick={() => {
                    if (num === 7) setVerified(true);
                  }}
                >
                  <span data-testid={`math-option-${num}`} className="text-xl">
                    {num}
                  </span>
                </StorybookButton>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div
              data-testid="parent-mastery-summary"
              className="bg-white rounded-2xl border-2 border-[#382C4E] px-4 py-2.5 flex flex-wrap justify-between gap-2 text-sm font-black"
            >
              <span>👑 Mastered: {stats.masteredCount} / {stats.totalWords}</span>
              <span>🌱 Learning: {stats.learningCount}</span>
              <span>💧 Due: {stats.dueCount}</span>
              <span>Fruit: {stats.byIsland['fruit-meadow'].mastered}/{stats.byIsland['fruit-meadow'].total}</span>
              <span>Home: {stats.byIsland['cozy-home'].mastered}/{stats.byIsland['cozy-home'].total}</span>
            </div>

            <div className="flex gap-2">
              {([1, 2, 3] as const).map((tier) => (
                <StorybookButton
                  key={tier}
                  color={state.selectedTier === tier ? '#69DB7C' : '#FFFFFF'}
                  onClick={() => dispatch({ type: 'SET_TIER', tier })}
                  className="flex-1"
                >
                  <span>Level {tier}</span>
                </StorybookButton>
              ))}
            </div>

            <div className="flex gap-3">
              <StorybookButton
                color={state.parentUnlockAll ? '#69DB7C' : '#FFFFFF'}
                onClick={() => dispatch({ type: 'SET_UNLOCK_ALL', enabled: !state.parentUnlockAll })}
                className="flex-1"
              >
                <span data-testid="unlock-all-toggle">
                  Unlock All: {state.parentUnlockAll ? 'ON' : 'OFF'}
                </span>
              </StorybookButton>
              <StorybookButton
                color={state.voiceEnabled ? '#BDE6F9' : '#FFFFFF'}
                onClick={() => {
                  const next = !state.voiceEnabled;
                  dispatch({ type: 'SET_VOICE', enabled: next });
                  voiceEngine.setEnabled(next);
                }}
              >
                <span>Voice: {state.voiceEnabled ? 'ON' : 'OFF'}</span>
              </StorybookButton>
              <StorybookButton
                color={state.soundEnabled ? '#BDE6F9' : '#FFFFFF'}
                onClick={() => {
                  const next = !state.soundEnabled;
                  dispatch({ type: 'SET_SOUND', enabled: next });
                  sfxEngine.setEnabled(next);
                }}
              >
                <span>Sound: {state.soundEnabled ? 'ON' : 'OFF'}</span>
              </StorybookButton>
            </div>

            <div className="flex justify-end pt-1">
              {!confirmReset ? (
                <StorybookButton color="#FFADAD" onClick={() => setConfirmReset(true)}>
                  <span>Reset Progress</span>
                </StorybookButton>
              ) : (
                <StorybookButton
                  color="#FF6B6B"
                  onClick={() => {
                    dispatch({ type: 'RESET_PROGRESS' });
                    setConfirmReset(false);
                  }}
                >
                  <span>Confirm Reset</span>
                </StorybookButton>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
```

Create `src/features/stickerBook/StickerBookScreen.tsx`:
```tsx
import { useState } from 'react';
import { getAllWords } from '../../curriculum/curriculumRepository';
import {
  getMasteryStats,
  isWordFullyMastered,
  needsPolish,
} from '../../curriculum/leitnerScheduler';
import { useGame } from '../../state/GameContext';
import { WordIllustration } from '../../shared/art/WordIllustration';
import { StorybookButton } from '../../shared/components/StorybookButton';
import { voiceEngine } from '../../core/audio/voiceEngine';

type StickerFilter = 'all' | 'mastered' | 'review';

export function StickerBookScreen({ onBack }: { onBack: () => void }) {
  const { state } = useGame();
  const [filter, setFilter] = useState<StickerFilter>('all');
  const words = getAllWords();
  const now = Date.now();
  const stats = getMasteryStats(words, state.wordMastery, now);

  const visibleWords = words.filter((word) => {
    const rec = state.wordMastery[word.id];
    if (filter === 'mastered') return isWordFullyMastered(rec);
    if (filter === 'review') return Boolean(rec && rec.box >= 1 && rec.nextReviewAt <= now);
    return true;
  });

  return (
    <div className="flex-1 flex flex-col gap-3 overflow-hidden">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <StorybookButton color="#FFE066" onClick={onBack}>
          <span>← Map</span>
        </StorybookButton>
        <h1 className="text-2xl font-black">Word Stickers</h1>
        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-full bg-white border-2 border-[#382C4E] font-black text-sm">
            ✨ {state.unlockedStickers.length} / {words.length}
          </div>
          <div
            data-testid="sticker-mastered-count"
            className="px-3 py-1.5 rounded-full bg-[#FFE066] border-2 border-[#382C4E] font-black text-sm"
          >
            👑 {stats.masteredCount} / {words.length}
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        {(['all', 'mastered', 'review'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-4 py-1.5 rounded-full border-2 border-[#382C4E] font-black text-sm ${
              filter === tab ? 'bg-[#BDE6F9]' : 'bg-white'
            }`}
          >
            {tab === 'all' ? 'All' : tab === 'mastered' ? '👑 Mastered' : '💧 Review'}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto grid grid-cols-4 sm:grid-cols-6 gap-3 pb-3 pr-1">
        {visibleWords.map((word) => {
          const rec = state.wordMastery[word.id];
          const unlocked = state.parentUnlockAll || state.unlockedStickers.includes(word.id);
          const mastered = isWordFullyMastered(rec);
          const polish = needsPolish(rec, now);
          const boxStars = mastered ? '👑' : rec?.box === 3 ? '⭐⭐' : rec?.box === 2 ? '⭐' : '';

          return (
            <button
              key={word.id}
              type="button"
              onClick={() => {
                if (unlocked) void voiceEngine.speakWord(word.audioKey, word.word);
              }}
              className={`relative rounded-3xl border-[3px] p-2 flex flex-col items-center justify-center gap-1 min-h-[104px] active:scale-95 transition-transform ${
                mastered ? 'bg-[#FFF9DB] border-[#F59F00]' : 'bg-white/95 border-[#382C4E]'
              }`}
            >
              {polish && <span className="absolute top-1.5 right-2 text-sm">💧</span>}
              {boxStars && <span className="absolute top-1.5 left-2 text-xs">{boxStars}</span>}
              <WordIllustration wordId={word.id} size={54} silhouette={!unlocked} />
              <span className="text-sm font-extrabold">
                {unlocked ? word.word : '🔒'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
```

Create `src/features/homeMap/HomeMapScreen.tsx`:
```tsx
import { useState } from 'react';
import { getAllWords, getIslands } from '../../curriculum/curriculumRepository';
import { getMasteryStats } from '../../curriculum/leitnerScheduler';
import { ISLAND_2_STAR_THRESHOLD, isIslandUnlocked } from '../../state/progressReducer';
import { useGame } from '../../state/GameContext';
import { StorybookButton } from '../../shared/components/StorybookButton';
import { ParentGateModal } from '../parentGate/ParentGateModal';
import type { IslandId } from '../../curriculum/types';

export type AppRoute =
  | { name: 'home' }
  | { name: 'feed-monster'; islandId: IslandId }
  | { name: 'word-train'; islandId: IslandId }
  | { name: 'bubble-pop'; islandId: IslandId }
  | { name: 'treehouse' }
  | { name: 'sticker-book' };

export function HomeMapScreen({ onNavigate }: { onNavigate: (route: AppRoute) => void }) {
  const { state } = useGame();
  const [parentOpen, setParentOpen] = useState(false);
  const islands = getIslands();
  const stats = getMasteryStats(getAllWords(), state.wordMastery, Date.now());

  return (
    <div className="flex-1 flex flex-col justify-between gap-2 relative">
      {/* Top HUD */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="px-3.5 py-2 rounded-full bg-white border-[3px] border-[#382C4E] font-black text-base shadow-sm">
            ⭐ {state.totalStars}
          </div>
          <button
            type="button"
            data-testid="hud-mastered-count"
            onClick={() => onNavigate({ name: 'sticker-book' })}
            className="px-3.5 py-2 rounded-full bg-[#FFF9DB] border-[3px] border-[#382C4E] font-black text-base shadow-sm active:scale-95"
          >
            👑 {stats.masteredCount} / {stats.totalWords}
          </button>
          <div className="px-3.5 py-2 rounded-full bg-[#FFE066] border-[3px] border-[#382C4E] font-black text-base">
            Level {state.selectedTier}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <StorybookButton color="#FFD166" onClick={() => onNavigate({ name: 'treehouse' })}>
            <span>🏡 Treehouse</span>
          </StorybookButton>
          <StorybookButton color="#FFB5E8" onClick={() => onNavigate({ name: 'sticker-book' })}>
            <span>📘 Stickers</span>
          </StorybookButton>
          <StorybookButton
            color="#FFFFFF"
            ariaLabel="Parents"
            onClick={() => setParentOpen(true)}
          >
            <span data-testid="parent-gate-button">⚙️</span>
          </StorybookButton>
        </div>
      </div>

      {/* Island Cards */}
      <div className="flex-1 grid grid-cols-2 gap-4 items-center py-1">
        {islands.map((island) => {
          const unlocked = isIslandUnlocked(state, island.id);
          return (
            <div
              key={island.id}
              style={{ backgroundColor: island.themeColor }}
              className="h-full max-h-[280px] rounded-[32px] border-4 border-[#382C4E] p-4 flex flex-col justify-between shadow-[0_6px_0_#382C4E] relative"
            >
              <div>
                <h2 className="text-2xl font-black">{island.title}</h2>
                <p className="text-sm font-bold opacity-80">{island.subtitle}</p>
              </div>

              {!unlocked ? (
                <div
                  data-testid={`island-lock-${island.id}`}
                  className="flex-1 flex flex-col items-center justify-center gap-1"
                >
                  <span className="text-4xl">🎈🔒</span>
                  <span className="font-black text-lg">
                    {state.totalStars} / {ISLAND_2_STAR_THRESHOLD} ⭐
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  <StorybookButton
                    color="#FFFFFF"
                    onClick={() => onNavigate({ name: 'feed-monster', islandId: island.id })}
                  >
                    <span>👾 Feed</span>
                  </StorybookButton>
                  <StorybookButton
                    color="#FFFFFF"
                    onClick={() => onNavigate({ name: 'word-train', islandId: island.id })}
                  >
                    <span>🚂 Train</span>
                  </StorybookButton>
                  <StorybookButton
                    color="#FFFFFF"
                    onClick={() => onNavigate({ name: 'bubble-pop', islandId: island.id })}
                  >
                    <span>🫧 Pop</span>
                  </StorybookButton>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <ParentGateModal open={parentOpen} onClose={() => setParentOpen(false)} />
    </div>
  );
}
```

Update `src/App.tsx`:
```tsx
import { useEffect, useState } from 'react';
import { SafePlayStage } from './core/layout/SafePlayStage';
import { GameProvider, useGame } from './state/GameContext';
import { HomeMapScreen, type AppRoute } from './features/homeMap/HomeMapScreen';
import { StickerBookScreen } from './features/stickerBook/StickerBookScreen';
import { sfxEngine } from './core/audio/sfxEngine';
import { voiceEngine } from './core/audio/voiceEngine';

function AppShell() {
  const [route, setRoute] = useState<AppRoute>({ name: 'home' });
  const { state } = useGame();

  useEffect(() => {
    sfxEngine.setEnabled(state.soundEnabled);
    voiceEngine.setEnabled(state.voiceEnabled);
  }, [state.soundEnabled, state.voiceEnabled]);

  useEffect(() => {
    const unlock = () => {
      sfxEngine.unlock();
      voiceEngine.unlock();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  return (
    <SafePlayStage>
      {route.name === 'home' && <HomeMapScreen onNavigate={setRoute} />}
      {route.name === 'sticker-book' && (
        <StickerBookScreen onBack={() => setRoute({ name: 'home' })} />
      )}
    </SafePlayStage>
  );
}

export function App() {
  return (
    <GameProvider>
      <AppShell />
    </GameProvider>
  );
}

export default App;
```

- [ ] **Step 4: Run tests**

Run: `pnpm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/homeMap src/features/parentGate src/features/stickerBook src/features/__tests__/homeAndParentGate.test.tsx src/App.tsx
git commit -m "feat: add HomeMap hub, ParentGate modal, and Word Sticker Book"
```

---

### Task 7: Mini-Game 1 — `FeedMonsterGame`

**Files:**
- Create: `src/features/games/feedMonster/feedMonsterLogic.ts`
- Create: `src/features/games/feedMonster/FeedMonsterGame.tsx`
- Modify: `src/App.tsx`
- Test: `src/features/games/feedMonster/__tests__/feedMonster.test.tsx`

**Interfaces:**
- Produces:
  - `MonsterPrompt` (`targetWord`, `targetCount`, `spokenOrder`, `options`: `WordItem[]`)
  - `generateFeedMonsterPrompts(islandId, tier, masteryMap, count?): MonsterPrompt[]`
  - `FeedMonsterGame({ islandId, onBack })`

- [ ] **Step 1: Write failing tests for FeedMonster prompt generation & funny error recovery**

Create `src/features/games/feedMonster/__tests__/feedMonster.test.tsx`:
```tsx
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { generateFeedMonsterPrompts } from '../feedMonsterLogic';
import { GameProvider } from '../../../../state/GameContext';
import { FeedMonsterGame } from '../FeedMonsterGame';

describe('FeedMonster', () => {
  it('generates 5 tier-adaptive prompts with 3-4 options each', () => {
    const prompts = generateFeedMonsterPrompts('fruit-meadow', 2, {}, 5);
    expect(prompts).toHaveLength(5);
    for (const p of prompts) {
      expect(p.options.length).toBeGreaterThanOrEqual(3);
      expect(p.options.some((o) => o.id === p.targetWord.id)).toBe(true);
    }
  });

  it('shows funny burp mood instead of red X on wrong food tap/feed', () => {
    render(
      <GameProvider>
        <FeedMonsterGame islandId="fruit-meadow" onBack={() => {}} />
      </GameProvider>
    );
    const wrongBtn = screen.getAllByTestId(/^food-option-/)[0];
    expect(wrongBtn).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('repeat-order-btn'));
    expect(screen.getByTestId('char-monster')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test src/features/games/feedMonster/__tests__/feedMonster.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `feedMonsterLogic.ts`, `FeedMonsterGame.tsx`, and route in `App.tsx`**

Create `src/features/games/feedMonster/feedMonsterLogic.ts`:
```ts
import { getWordsForIsland } from '../../../curriculum/curriculumRepository';
import { composeRoundWords, type MasteryRecord } from '../../../curriculum/leitnerScheduler';
import type { DifficultyTier, IslandId, WordItem } from '../../../curriculum/types';

export interface MonsterPrompt {
  targetWord: WordItem;
  targetCount: number;
  spokenOrder: string;
  options: WordItem[];
}

export function generateFeedMonsterPrompts(
  islandId: IslandId,
  tier: DifficultyTier,
  masteryMap: Record<string, MasteryRecord>,
  count = 5
): MonsterPrompt[] {
  const pool = getWordsForIsland(islandId, tier).filter(
    (w) => w.category === 'fruit' || w.category === 'animal' || w.category === 'object' || w.category === 'furniture'
  );
  const targets = composeRoundWords(pool, masteryMap, count, Date.now());

  return targets.map((targetWord) => {
    const targetCount = tier === 1 ? 1 : 2;
    const distractors = pool.filter((w) => w.id !== targetWord.id).slice(0, 3);
    const options = [targetWord, ...distractors].sort((a, b) => a.id.localeCompare(b.id));
    const spokenOrder =
      tier === 1
        ? `I want ${targetWord.article} ${targetWord.word}!`
        : tier === 2
        ? `Give me ${targetCount} ${targetWord.plural}!`
        : `Give me the ${targetWord.word}, please!`;
    return { targetWord, targetCount, spokenOrder, options };
  });
}
```

Create `src/features/games/feedMonster/FeedMonsterGame.tsx`:
```tsx
import { useEffect, useMemo, useRef, useState } from 'react';
import { generateFeedMonsterPrompts, type MonsterPrompt } from './feedMonsterLogic';
import { useGame } from '../../../state/GameContext';
import { CharacterIllustration, WordIllustration } from '../../../shared/art/WordIllustration';
import { StorybookButton } from '../../../shared/components/StorybookButton';
import { AnimatedHandHint } from '../../../shared/components/AnimatedHandHint';
import { StarBurstOverlay } from '../../../shared/components/StarBurstOverlay';
import { WarmIntroCard } from '../../../shared/components/WarmIntroCard';
import { sfxEngine } from '../../../core/audio/sfxEngine';
import { voiceEngine } from '../../../core/audio/voiceEngine';
import type { IslandId, WordItem } from '../../../curriculum/types';

export function FeedMonsterGame({
  islandId,
  onBack,
}: {
  islandId: IslandId;
  onBack: () => void;
}) {
  const { state, dispatch } = useGame();
  const initialPrompts = useMemo(
    () => generateFeedMonsterPrompts(islandId, state.selectedTier, state.wordMastery, 5),
    [islandId, state.selectedTier]
  );

  const [queue, setQueue] = useState<Array<MonsterPrompt & { isRetry?: boolean }>>(initialPrompts);
  const [index, setIndex] = useState(0);
  const [fedCount, setFedCount] = useState(0);
  const [missesOnCurrent, setMissesOnCurrent] = useState(0);
  const [introWordId, setIntroWordId] = useState<string | null>(null);
  const [seenIntroIds, setSeenIntroIds] = useState<Record<string, boolean>>({});
  const [mood, setMood] = useState<'idle' | 'happy' | 'burp'>('idle');
  const [bubbleText, setBubbleText] = useState('');
  const [showHint, setShowHint] = useState(true);
  const [doneStars, setDoneStars] = useState<number | null>(null);
  const idleTimer = useRef<number | null>(null);

  const current = queue[index];

  useEffect(() => {
    if (!current) return;
    const rec = state.wordMastery[current.targetWord.id];
    const isBrandNew = !rec || rec.box === 0;
    if (isBrandNew && !seenIntroIds[current.targetWord.id] && !current.isRetry) {
      setIntroWordId(current.targetWord.id);
      return;
    }
    setIntroWordId(null);
    setBubbleText(current.spokenOrder);
    void voiceEngine.speakText(current.spokenOrder);
    setShowHint(index === 0);
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setShowHint(true), 4000);
    return () => {
      if (idleTimer.current) window.clearTimeout(idleTimer.current);
    };
  }, [index, current, seenIntroIds]);

  const visibleOptions = useMemo(() => {
    if (!current) return [];
    if (missesOnCurrent < 2) return current.options;
    const distractor = current.options.find((o) => o.id !== current.targetWord.id);
    return distractor ? [current.targetWord, distractor] : [current.targetWord];
  }, [current, missesOnCurrent]);

  const handleFeed = (item: WordItem) => {
    if (!current || doneStars !== null) return;
    setShowHint(false);

    if (item.id === current.targetWord.id) {
      sfxEngine.play('chime');
      setMood('happy');
      const nextFed = fedCount + 1;
      if (nextFed >= current.targetCount) {
        const assisted = showHint || missesOnCurrent >= 2;
        const firstTry = !current.isRetry && missesOnCurrent === 0;
        dispatch({
          type: 'RECORD_WORD_RESULT',
          wordId: item.id,
          isCorrect: true,
          firstTry,
          assisted,
          gameKind: 'feed-monster',
          skillTag: 'listening',
        });
        if (index + 1 >= queue.length) {
          dispatch({ type: 'ADD_STARS', amount: 4 });
          sfxEngine.play('fanfare');
          setDoneStars(4);
        } else {
          window.setTimeout(() => {
            setMood('idle');
            setFedCount(0);
            setMissesOnCurrent(0);
            setIndex((i) => i + 1);
          }, 550);
        }
      } else {
        setFedCount(nextFed);
      }
    } else {
      sfxEngine.play('burp');
      setMood('burp');
      const nextMisses = missesOnCurrent + 1;
      setMissesOnCurrent(nextMisses);
      if (nextMisses === 1 && !current.isRetry) {
        setQueue((prev) => [...prev, { ...current, isRetry: true }]);
      }
      dispatch({
        type: 'RECORD_WORD_RESULT',
        wordId: current.targetWord.id,
        isCorrect: false,
        firstTry: !current.isRetry && nextMisses === 1,
        assisted: false,
        gameKind: 'feed-monster',
        skillTag: 'listening',
      });
      const funnyMsg = `Oops! That's ${item.article} ${item.word}! ${current.spokenOrder}`;
      setBubbleText(funnyMsg);
      void voiceEngine.speakText(funnyMsg);
      window.setTimeout(() => setMood('idle'), 900);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between relative">
      <div className="flex items-center justify-between">
        <StorybookButton color="#FFE066" onClick={onBack}>
          <span>← Map</span>
        </StorybookButton>
        <div className="px-4 py-2 rounded-full bg-white border-[3px] border-[#382C4E] font-black">
          {index + 1} / {queue.length}
        </div>
        <StorybookButton
          color="#BDE6F9"
          onClick={() => current && void voiceEngine.speakText(current.spokenOrder)}
        >
          <span data-testid="repeat-order-btn">🔊 Listen</span>
        </StorybookButton>
      </div>

      {current && (
        <div className="flex-1 flex items-center justify-around gap-4">
          <div className="flex flex-col items-center gap-2">
            <div className="bg-white border-[3px] border-[#382C4E] rounded-3xl px-5 py-3 font-black text-lg max-w-xs text-center shadow-sm">
              {bubbleText}
            </div>
            <div className="relative">
              <CharacterIllustration id="monster" mood={mood} size={140} />
              <div className="text-center font-black text-sm">
                {fedCount} / {current.targetCount}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 relative">
            {visibleOptions.map((opt, idx) => {
              const highlightScaffold = missesOnCurrent >= 2 && opt.id === current.targetWord.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`food-option-${opt.id}`}
                  onClick={() => handleFeed(opt)}
                  className={`relative bg-white rounded-3xl border-[3px] border-[#382C4E] shadow-[0_5px_0_#382C4E] p-3 flex flex-col items-center gap-1 min-w-[110px] min-h-[104px] active:translate-y-1 ${
                    highlightScaffold ? 'ring-4 ring-[#69DB7C]' : ''
                  }`}
                >
                  <WordIllustration wordId={opt.id} size={64} />
                  {state.selectedTier > 1 && <span className="font-black text-sm">{opt.word}</span>}
                  {idx === 0 && (
                    <div className="absolute -bottom-3 -right-3">
                      <AnimatedHandHint visible={showHint} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {current && introWordId === current.targetWord.id && (
        <WarmIntroCard
          word={current.targetWord}
          onReady={() => {
            setSeenIntroIds((prev) => ({ ...prev, [current.targetWord.id]: true }));
            setIntroWordId(null);
          }}
        />
      )}

      {doneStars !== null && (
        <StarBurstOverlay starsEarned={doneStars} onContinue={onBack} />
      )}
    </div>
  );
}
```

Add `feed-monster` route in `src/App.tsx`:
```tsx
import { FeedMonsterGame } from './features/games/feedMonster/FeedMonsterGame';
// inside AppShell:
      {route.name === 'feed-monster' && (
        <FeedMonsterGame islandId={route.islandId} onBack={() => setRoute({ name: 'home' })} />
      )}
```

- [ ] **Step 4: Run tests**

Run: `pnpm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/games/feedMonster src/App.tsx
git commit -m "feat: implement FeedMonsterGame with tier orders and funny error feedback"
```

---

### Task 8: Mini-Game 2 — `WordTrainGame` & `LiveSentenceStage` (with Silly Mode)

**Files:**
- Create: `src/features/games/wordTrain/LiveSentenceStage.tsx`
- Create: `src/features/games/wordTrain/WordTrainGame.tsx`
- Modify: `src/App.tsx`
- Test: `src/features/games/wordTrain/__tests__/wordTrain.test.tsx`

**Interfaces:**
- Produces:
  - `LiveSentenceStage({ subject, verb, complement, sentence })`
  - `WordTrainGame({ islandId, onBack })`

- [ ] **Step 1: Write failing tests for WordTrain mismatch bounce + valid sentence actuation + Silly Mode**

Create `src/features/games/wordTrain/__tests__/wordTrain.test.tsx`:
```tsx
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { GameProvider } from '../../../../state/GameContext';
import { WordTrainGame } from '../WordTrainGame';

describe('WordTrainGame', () => {
  it('shows magnetic bounce feedback on subject-verb mismatch and acts out valid train', () => {
    render(
      <GameProvider>
        <WordTrainGame islandId="cozy-home" onBack={() => {}} />
      </GameProvider>
    );

    fireEvent.click(screen.getByTestId('train-block-sub-cats'));
    fireEvent.click(screen.getByTestId('train-block-verb-is-sleeping'));
    fireEvent.click(screen.getByTestId('train-block-comp-on-bed'));
    fireEvent.click(screen.getByTestId('train-go-btn'));

    expect(screen.getByTestId('train-bounce-hint')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('train-block-verb-are-sleeping'));
    fireEvent.click(screen.getByTestId('train-go-btn'));

    expect(screen.getByTestId('live-sentence-stage')).toHaveTextContent('The cats are sleeping on the bed!');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test src/features/games/wordTrain/__tests__/wordTrain.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `LiveSentenceStage.tsx`, `WordTrainGame.tsx`, and wire `App.tsx`**

Create `src/features/games/wordTrain/LiveSentenceStage.tsx`:
```tsx
import { CharacterIllustration, WordIllustration } from '../../../shared/art/WordIllustration';
import type { WordTrainBlock } from '../../../curriculum/types';

export function LiveSentenceStage({
  subject,
  verb,
  complement,
  sentence,
}: {
  subject?: WordTrainBlock;
  verb?: WordTrainBlock;
  complement?: WordTrainBlock;
  sentence: string;
}) {
  const actorId = subject?.actorId ?? 'cat';
  const propId = complement?.propId ?? 'bed';
  const isSilly = Boolean(subject?.isSillyOk || complement?.isSillyOk);

  return (
    <div
      data-testid="live-sentence-stage"
      className="bg-white/90 border-[3px] border-[#382C4E] rounded-3xl px-5 py-3 flex items-center justify-between gap-4 min-h-[112px]"
    >
      <div className="flex items-center gap-3">
        <div className={verb?.verbKind === 'action-jump' ? 'animate-gentle-bounce' : ''}>
          <CharacterIllustration id={actorId} mood={isSilly ? 'silly' : 'happy'} size={76} />
        </div>
        <span className="text-xl font-black text-[#FF8A7A]">
          {complement?.preposition === 'under' ? '⬇️' : complement?.preposition === 'in' ? '📦' : '➡️'}
        </span>
        <WordIllustration wordId={propId} size={68} />
      </div>
      <div className="text-xl font-black text-right flex-1">
        {sentence || 'Build a train!'}
      </div>
    </div>
  );
}
```

Create `src/features/games/wordTrain/WordTrainGame.tsx`:
```tsx
import { useState } from 'react';
import { getTrainBlocks } from '../../../curriculum/curriculumRepository';
import { validateWordTrain } from '../../../curriculum/wordTrainValidator';
import { isSillyModeAvailable } from '../../../state/progressReducer';
import { useGame } from '../../../state/GameContext';
import type { IslandId, WordTrainBlock } from '../../../curriculum/types';
import { StorybookButton } from '../../../shared/components/StorybookButton';
import { StarBurstOverlay } from '../../../shared/components/StarBurstOverlay';
import { LiveSentenceStage } from './LiveSentenceStage';
import { sfxEngine } from '../../../core/audio/sfxEngine';
import { voiceEngine } from '../../../core/audio/voiceEngine';

export function WordTrainGame({
  islandId,
  onBack,
}: {
  islandId: IslandId;
  onBack: () => void;
}) {
  const { state, dispatch } = useGame();
  const sillyUnlocked = isSillyModeAvailable(state, islandId);
  const sillyActive = sillyUnlocked && state.sillyModeEnabled;
  const blocks = getTrainBlocks(islandId, sillyActive);

  const [subject, setSubject] = useState<WordTrainBlock | undefined>();
  const [verb, setVerb] = useState<WordTrainBlock | undefined>();
  const [complement, setComplement] = useState<WordTrainBlock | undefined>();
  const [activeSentence, setActiveSentence] = useState('');
  const [hintRole, setHintRole] = useState<string | null>(null);
  const [builtCount, setBuiltCount] = useState(0);
  const [doneStars, setDoneStars] = useState<number | null>(null);

  const subjects = blocks.filter((b) => b.role === 'subject');
  const verbs = blocks.filter((b) => b.role === 'verb');
  const complements = blocks.filter((b) => b.role === 'complement');

  const handleGo = () => {
    const check = validateWordTrain({ subject, verb, complement }, sillyActive);
    if (!check.valid) {
      sfxEngine.play('boing');
      setHintRole(check.suggestedHintRole ?? 'verb');
      return;
    }

    setHintRole(null);
    setActiveSentence(check.sentence);
    sfxEngine.play('whistle');
    void voiceEngine.speakSequence(
      [subject!.audioKey, verb!.audioKey, complement!.audioKey],
      check.sentence
    );

    for (const wordId of [subject?.actorId, complement?.propId]) {
      if (wordId) {
        dispatch({
          type: 'RECORD_WORD_RESULT',
          wordId,
          isCorrect: true,
          firstTry: true,
          assisted: false,
          gameKind: 'word-train',
          skillTag: 'grammar',
        });
      }
    }

    const nextCount = builtCount + 1;
    setBuiltCount(nextCount);
    if (nextCount >= 3) {
      dispatch({ type: 'COMPLETE_WORD_TRAIN', islandId });
      dispatch({ type: 'ADD_STARS', amount: 4 });
      sfxEngine.play('fanfare');
      setDoneStars(4);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between gap-2 relative">
      <div className="flex items-center justify-between gap-2">
        <StorybookButton color="#FFE066" onClick={onBack}>
          <span>← Map</span>
        </StorybookButton>

        <div className="font-black text-lg">🚂 {builtCount} / 3</div>

        <StorybookButton
          color={sillyActive ? '#FFB5E8' : '#FFFFFF'}
          disabled={!sillyUnlocked}
          onClick={() => dispatch({ type: 'SET_SILLY_MODE', enabled: !state.sillyModeEnabled })}
        >
          <span>{sillyUnlocked ? `🤡 Silly: ${sillyActive ? 'ON' : 'OFF'}` : '🤡 🔒'}</span>
        </StorybookButton>
      </div>

      <LiveSentenceStage
        subject={subject}
        verb={verb}
        complement={complement}
        sentence={activeSentence}
      />

      {hintRole && (
        <div data-testid="train-bounce-hint" className="text-center text-sm font-black text-[#FF6B6B]">
          Oops! Match the glowing car!
        </div>
      )}

      {/* Color-coded grammar slots */}
      <div className="grid grid-cols-3 gap-2">
        <div className={`p-2 rounded-2xl border-2 border-[#382C4E] bg-[#BDE6F9] flex flex-wrap gap-1.5 ${hintRole === 'subject' ? 'ring-4 ring-[#FFD166]' : ''}`}>
          {subjects.map((b) => (
            <button
              key={b.id}
              type="button"
              data-testid={`train-block-${b.id}`}
              onClick={() => {
                setSubject(b);
                void voiceEngine.speakWord(b.audioKey, b.text);
              }}
              className={`px-3 py-2 rounded-xl border-2 border-[#382C4E] font-extrabold text-sm ${
                subject?.id === b.id ? 'bg-[#FFE066]' : 'bg-white'
              }`}
            >
              {b.text}
            </button>
          ))}
        </div>

        <div className={`p-2 rounded-2xl border-2 border-[#382C4E] bg-[#FFD8A8] flex flex-wrap gap-1.5 ${hintRole === 'verb' ? 'ring-4 ring-[#FFD166]' : ''}`}>
          {verbs.map((b) => (
            <button
              key={b.id}
              type="button"
              data-testid={`train-block-${b.id}`}
              onClick={() => {
                setVerb(b);
                void voiceEngine.speakWord(b.audioKey, b.text);
              }}
              className={`px-3 py-2 rounded-xl border-2 border-[#382C4E] font-extrabold text-sm ${
                verb?.id === b.id ? 'bg-[#FFE066]' : 'bg-white'
              }`}
            >
              {b.text}
            </button>
          ))}
        </div>

        <div className={`p-2 rounded-2xl border-2 border-[#382C4E] bg-[#B7E4C7] flex flex-wrap gap-1.5 ${hintRole === 'complement' ? 'ring-4 ring-[#FFD166]' : ''}`}>
          {complements.map((b) => (
            <button
              key={b.id}
              type="button"
              data-testid={`train-block-${b.id}`}
              onClick={() => {
                setComplement(b);
                void voiceEngine.speakWord(b.audioKey, b.text);
              }}
              className={`px-3 py-2 rounded-xl border-2 border-[#382C4E] font-extrabold text-sm ${
                complement?.id === b.id ? 'bg-[#FFE066]' : 'bg-white'
              }`}
            >
              {b.text}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-center">
        <StorybookButton color="#69DB7C" onClick={handleGo}>
          <span data-testid="train-go-btn" className="text-lg">
            🚂 Chug Chug!
          </span>
        </StorybookButton>
      </div>

      {doneStars !== null && <StarBurstOverlay starsEarned={doneStars} onContinue={onBack} />}
    </div>
  );
}
```

Wire `word-train` in `src/App.tsx`:
```tsx
import { WordTrainGame } from './features/games/wordTrain/WordTrainGame';
// inside AppShell:
      {route.name === 'word-train' && (
        <WordTrainGame islandId={route.islandId} onBack={() => setRoute({ name: 'home' })} />
      )}
```

- [ ] **Step 4: Run tests**

Run: `pnpm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/games/wordTrain src/App.tsx
git commit -m "feat: implement WordTrainGame with magnetic mismatch bounce and Silly Mode"
```

---

### Task 9: Mini-Game 3 — `BubblePopGame` (Tier 1 Pictures, Tier 2 Phonics Gap, Tier 3 Full Spelling)

**Files:**
- Create: `src/features/games/bubblePop/bubblePopLogic.ts`
- Create: `src/features/games/bubblePop/BubblePopGame.tsx`
- Modify: `src/App.tsx`
- Test: `src/features/games/bubblePop/__tests__/bubblePop.test.tsx`

**Interfaces:**
- Produces:
  - `BubblePrompt`, `generateBubblePrompts(islandId, tier, masteryMap, count?)`, `splitPhonicsGap(word)`
  - `BubblePopGame({ islandId, onBack })`

- [ ] **Step 1: Write failing tests for all 3 difficulty modes in `BubblePop`**

Create `src/features/games/bubblePop/__tests__/bubblePop.test.tsx`:
```tsx
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { generateBubblePrompts, splitPhonicsGap } from '../bubblePopLogic';
import { getWordsForIsland } from '../../../../curriculum/curriculumRepository';
import { GameProvider } from '../../../../state/GameContext';
import { BubblePopGame } from '../BubblePopGame';

describe('bubblePopLogic', () => {
  it('splits a word at its phonics missingIndex', () => {
    const cat = getWordsForIsland('cozy-home').find((w) => w.id === 'cat')!;
    expect(splitPhonicsGap(cat)).toEqual({
      prefix: 'c',
      missingLetter: 'a',
      suffix: 't',
    });
  });

  it('generates 5 prompts across tiers', () => {
    expect(generateBubblePrompts('fruit-meadow', 1, {}, 5)).toHaveLength(5);
    expect(generateBubblePrompts('cozy-home', 2, {}, 5)[0].letterChoices.length).toBeGreaterThanOrEqual(3);
  });
});

describe('BubblePopGame', () => {
  it('renders picture bubbles in Tier 1', () => {
    render(
      <GameProvider>
        <BubblePopGame islandId="fruit-meadow" onBack={() => {}} />
      </GameProvider>
    );
    const bubbles = screen.getAllByTestId(/^bubble-item-/);
    expect(bubbles.length).toBeGreaterThanOrEqual(3);
    fireEvent.click(bubbles[0]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test src/features/games/bubblePop/__tests__/bubblePop.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `bubblePopLogic.ts`, `BubblePopGame.tsx`, and wire `App.tsx`**

Create `src/features/games/bubblePop/bubblePopLogic.ts`:
```ts
import { getWordsForIsland } from '../../../curriculum/curriculumRepository';
import { composeRoundWords, type MasteryRecord } from '../../../curriculum/leitnerScheduler';
import type { DifficultyTier, IslandId, WordItem } from '../../../curriculum/types';

export interface BubblePrompt {
  target: WordItem;
  pictureChoices: WordItem[];
  letterChoices: string[];
  missingLetter: string;
}

export function splitPhonicsGap(word: WordItem): {
  prefix: string;
  missingLetter: string;
  suffix: string;
} {
  const idx = Math.min(word.word.length - 1, Math.max(0, word.phonics.missingIndex));
  return {
    prefix: word.word.slice(0, idx),
    missingLetter: word.word[idx],
    suffix: word.word.slice(idx + 1),
  };
}

export function generateBubblePrompts(
  islandId: IslandId,
  tier: DifficultyTier,
  masteryMap: Record<string, MasteryRecord>,
  count = 5
): BubblePrompt[] {
  const pool = getWordsForIsland(islandId, tier);
  const targets = composeRoundWords(pool, masteryMap, count, Date.now());
  const alphabet = ['a', 'e', 'i', 'o', 'u', 'b', 'c', 'p', 't', 'r', 's'];

  return targets.map((target) => {
    const distractors = pool.filter((w) => w.id !== target.id).slice(0, 3);
    const pictureChoices = [target, ...distractors].sort((a, b) => a.id.localeCompare(b.id));
    const { missingLetter } = splitPhonicsGap(target);
    const extraLetters = alphabet.filter((l) => !target.word.includes(l)).slice(0, 3);
    const letterChoices =
      tier === 3
        ? Array.from(new Set([...target.word.split(''), ...extraLetters.slice(0, 2)])).sort()
        : Array.from(new Set([missingLetter, ...extraLetters])).sort();

    return { target, pictureChoices, letterChoices, missingLetter };
  });
}
```

Create `src/features/games/bubblePop/BubblePopGame.tsx`:
```tsx
import { useEffect, useMemo, useState } from 'react';
import { generateBubblePrompts, splitPhonicsGap, type BubblePrompt } from './bubblePopLogic';
import { useGame } from '../../../state/GameContext';
import type { IslandId, WordItem } from '../../../curriculum/types';
import type { SkillTag } from '../../../curriculum/leitnerScheduler';
import { StorybookButton } from '../../../shared/components/StorybookButton';
import { WordIllustration } from '../../../shared/art/WordIllustration';
import { StarBurstOverlay } from '../../../shared/components/StarBurstOverlay';
import { WarmIntroCard } from '../../../shared/components/WarmIntroCard';
import { sfxEngine } from '../../../core/audio/sfxEngine';
import { voiceEngine } from '../../../core/audio/voiceEngine';

export function BubblePopGame({
  islandId,
  onBack,
}: {
  islandId: IslandId;
  onBack: () => void;
}) {
  const { state, dispatch } = useGame();
  const initialPrompts = useMemo(
    () => generateBubblePrompts(islandId, state.selectedTier, state.wordMastery, 5),
    [islandId, state.selectedTier]
  );

  const [queue, setQueue] = useState<Array<BubblePrompt & { isRetry?: boolean }>>(initialPrompts);
  const [index, setIndex] = useState(0);
  const [spelled, setSpelled] = useState('');
  const [missesOnCurrent, setMissesOnCurrent] = useState(0);
  const [introWordId, setIntroWordId] = useState<string | null>(null);
  const [seenIntroIds, setSeenIntroIds] = useState<Record<string, boolean>>({});
  const [wiggleId, setWiggleId] = useState<string | null>(null);
  const [doneStars, setDoneStars] = useState<number | null>(null);

  const current = queue[index];

  useEffect(() => {
    if (!current) return;
    setSpelled('');
    const rec = state.wordMastery[current.target.id];
    const isBrandNew = !rec || rec.box === 0;
    if (isBrandNew && !seenIntroIds[current.target.id] && !current.isRetry) {
      setIntroWordId(current.target.id);
      return;
    }
    setIntroWordId(null);
    void voiceEngine.speakWord(current.target.audioKey, current.target.word);
  }, [index, current, seenIntroIds]);

  const advanceRound = (wordId: string, skillTag: SkillTag) => {
    const firstTry = !current?.isRetry && missesOnCurrent === 0;
    const assisted = missesOnCurrent >= 2;
    dispatch({
      type: 'RECORD_WORD_RESULT',
      wordId,
      isCorrect: true,
      firstTry,
      assisted,
      gameKind: 'bubble-pop',
      skillTag,
    });
    if (index + 1 >= queue.length) {
      dispatch({ type: 'ADD_STARS', amount: 4 });
      sfxEngine.play('fanfare');
      setDoneStars(4);
    } else {
      window.setTimeout(() => {
        setMissesOnCurrent(0);
        setIndex((i) => i + 1);
      }, 450);
    }
  };

  const recordMiss = (skillTag: SkillTag) => {
    if (!current) return;
    const nextMisses = missesOnCurrent + 1;
    setMissesOnCurrent(nextMisses);
    if (nextMisses === 1 && !current.isRetry) {
      setQueue((prev) => [...prev, { ...current, isRetry: true }]);
    }
    dispatch({
      type: 'RECORD_WORD_RESULT',
      wordId: current.target.id,
      isCorrect: false,
      firstTry: !current.isRetry && nextMisses === 1,
      assisted: false,
      gameKind: 'bubble-pop',
      skillTag,
    });
  };

  const handleTier1Pop = (choice: WordItem) => {
    if (!current) return;
    if (choice.id === current.target.id) {
      sfxEngine.play('pop');
      advanceRound(current.target.id, 'listening');
    } else {
      sfxEngine.play('boing');
      setWiggleId(choice.id);
      recordMiss('listening');
      void voiceEngine.speakWord(choice.audioKey, choice.word);
      window.setTimeout(() => setWiggleId(null), 500);
    }
  };

  const handleTier2Letter = (letter: string) => {
    if (!current) return;
    if (letter === current.missingLetter) {
      sfxEngine.play('pop');
      void voiceEngine.speakWord(current.target.audioKey, current.target.word);
      advanceRound(current.target.id, 'phonics');
    } else {
      sfxEngine.play('boing');
      recordMiss('phonics');
      void voiceEngine.speakText(letter);
    }
  };

  const handleTier3Letter = (letter: string) => {
    if (!current) return;
    const expected = current.target.word[spelled.length];
    if (letter === expected) {
      sfxEngine.play('pop');
      const next = spelled + letter;
      setSpelled(next);
      void voiceEngine.speakText(letter);
      if (next === current.target.word) {
        void voiceEngine.speakWord(current.target.audioKey, current.target.word);
        advanceRound(current.target.id, 'spelling');
      }
    } else {
      sfxEngine.play('boing');
      recordMiss('spelling');
      void voiceEngine.speakText(letter);
    }
  };

  if (!current) return null;
  const gap = splitPhonicsGap(current.target);
  const tier1Choices =
    missesOnCurrent >= 2
      ? current.pictureChoices.filter((c, i) => c.id === current.target.id || i === 0).slice(0, 2)
      : current.pictureChoices;

  return (
    <div className="flex-1 flex flex-col justify-between relative">
      <div className="flex items-center justify-between">
        <StorybookButton color="#FFE066" onClick={onBack}>
          <span>← Map</span>
        </StorybookButton>
        <div className="px-4 py-2 rounded-full bg-white border-[3px] border-[#382C4E] font-black">
          🫧 {index + 1} / {queue.length}
        </div>
        <StorybookButton
          color="#BDE6F9"
          onClick={() => void voiceEngine.speakWord(current.target.audioKey, current.target.word)}
        >
          <span>🔊 Word</span>
        </StorybookButton>
      </div>

      {state.selectedTier === 1 ? (
        <div className="flex-1 flex items-center justify-center gap-5 flex-wrap">
          {tier1Choices.map((choice) => {
            const highlightScaffold = missesOnCurrent >= 2 && choice.id === current.target.id;
            return (
              <button
                key={choice.id}
                type="button"
                data-testid={`bubble-item-${choice.id}`}
                onClick={() => handleTier1Pop(choice)}
                className={`w-28 h-28 rounded-full bg-[#E6F7FF]/90 border-4 border-[#382C4E] shadow-lg flex items-center justify-center animate-gentle-bounce ${
                  wiggleId === choice.id ? 'scale-90 opacity-60' : ''
                } ${highlightScaffold ? 'ring-4 ring-[#69DB7C]' : ''}`}
              >
                <WordIllustration wordId={choice.id} size={74} />
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <div className="bg-white border-[3px] border-[#382C4E] rounded-3xl px-8 py-4 flex items-center gap-5">
            <WordIllustration wordId={current.target.id} size={76} />
            <div className="text-4xl font-black tracking-widest">
              {state.selectedTier === 2
                ? `${gap.prefix}_${gap.suffix}`
                : current.target.word
                    .split('')
                    .map((ch, idx) => (idx < spelled.length ? ch : '_'))
                    .join(' ')}
            </div>
          </div>

          <div className="flex gap-3 flex-wrap justify-center">
            {current.letterChoices.map((letter) => (
              <button
                key={letter}
                type="button"
                data-testid={`bubble-letter-${letter}`}
                onClick={() =>
                  state.selectedTier === 2
                    ? handleTier2Letter(letter)
                    : handleTier3Letter(letter)
                }
                className="w-16 h-16 rounded-full bg-[#FFE066] border-[3px] border-[#382C4E] shadow-[0_4px_0_#382C4E] text-2xl font-black active:translate-y-1"
              >
                {letter}
              </button>
            ))}
          </div>
        </div>
      )}

      {introWordId === current.target.id && (
        <WarmIntroCard
          word={current.target}
          onReady={() => {
            setSeenIntroIds((prev) => ({ ...prev, [current.target.id]: true }));
            setIntroWordId(null);
          }}
        />
      )}

      {doneStars !== null && <StarBurstOverlay starsEarned={doneStars} onContinue={onBack} />}
    </div>
  );
}
```

Wire `bubble-pop` in `src/App.tsx`:
```tsx
import { BubblePopGame } from './features/games/bubblePop/BubblePopGame';
// inside AppShell:
      {route.name === 'bubble-pop' && (
        <BubblePopGame islandId={route.islandId} onBack={() => setRoute({ name: 'home' })} />
      )}
```

- [ ] **Step 4: Run tests**

Run: `pnpm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/games/bubblePop src/App.tsx
git commit -m "feat: implement BubblePopGame with picture, phonics gap, and spelling modes"
```

---

### Task 10: `TreehouseScreen` (Pet Hatching, Furniture Unlocks & Spatial English Sentences)

**Files:**
- Create: `src/features/treehouse/treehouseLogic.ts`
- Create: `src/features/treehouse/TreehouseScreen.tsx`
- Modify: `src/App.tsx`
- Test: `src/features/treehouse/__tests__/treehouse.test.tsx`

**Interfaces:**
- Produces:
  - `computeSpatialSentence(petName, petPos, furniturePlacements, furnitureDefs): string`
  - `getNextUnlockableGift(state): { kind: 'pet' | 'furniture'; id: string; name: string; starCost: number } | null`
  - `TreehouseScreen({ onBack })`

- [ ] **Step 1: Write failing tests for Treehouse spatial sentences & free milestone hatching**

Create `src/features/treehouse/__tests__/treehouse.test.tsx`:
```tsx
import { describe, expect, it } from 'vitest';
import { computeSpatialSentence, getNextUnlockableGift } from '../treehouseLogic';
import { createDefaultProgressState } from '../../../core/storage/progressStore';
import { getAllFurniture } from '../../../curriculum/curriculumRepository';

describe('treehouseLogic', () => {
  it('computes on/under spatial English sentences when a pet is near furniture', () => {
    const furniture = getAllFurniture();
    const layout = [{ itemId: 'furn-bed', kind: 'furniture' as const, x: 0.6, y: 0.6 }];

    expect(computeSpatialSentence('The fox', { x: 0.6, y: 0.45 }, layout, furniture)).toBe(
      'The fox is on the blue bed!'
    );
    expect(computeSpatialSentence('The fox', { x: 0.6, y: 0.78 }, layout, furniture)).toBe(
      'The fox is under the blue bed!'
    );
  });

  it('finds next unlockable gift milestone from earned stars', () => {
    const state = { ...createDefaultProgressState(), totalStars: 5 };
    const gift = getNextUnlockableGift(state);
    expect(gift?.id).toBe('furn-chair');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test src/features/treehouse/__tests__/treehouse.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `treehouseLogic.ts`, `TreehouseScreen.tsx`, and wire `App.tsx`**

Create `src/features/treehouse/treehouseLogic.ts`:
```ts
import { getAllFurniture, getAllPets } from '../../curriculum/curriculumRepository';
import type { ProgressState, TreehousePlacement } from '../../core/storage/progressStore';
import type { FurnitureDefinition } from '../../curriculum/types';

export function computeSpatialSentence(
  petLabel: string,
  petPos: { x: number; y: number },
  layout: TreehousePlacement[],
  furnitureDefs: FurnitureDefinition[]
): string {
  for (const item of layout) {
    if (item.kind !== 'furniture') continue;
    const dx = Math.abs(petPos.x - item.x);
    const dy = petPos.y - item.y;
    if (dx < 0.16 && Math.abs(dy) < 0.24) {
      const def = furnitureDefs.find((f) => f.id === item.itemId);
      if (!def) continue;
      const prep = dy <= 0 ? 'on' : 'under';
      return `${petLabel} is ${prep} the ${def.name.toLowerCase()}!`;
    }
  }
  return `${petLabel} is in the treehouse!`;
}

export function getNextUnlockableGift(
  state: ProgressState
): { kind: 'pet' | 'furniture'; id: string; name: string; starCost: number } | null {
  for (const furn of getAllFurniture()) {
    if (!state.unlockedFurniture.includes(furn.id)) {
      return { kind: 'furniture', id: furn.id, name: furn.name, starCost: furn.starCost };
    }
  }
  for (const pet of getAllPets()) {
    if (!state.unlockedPets.includes(pet.id)) {
      return { kind: 'pet', id: pet.id, name: pet.name, starCost: pet.starCost };
    }
  }
  return null;
}
```

Create `src/features/treehouse/TreehouseScreen.tsx`:
```tsx
import { useRef, useState } from 'react';
import { getAllFurniture, getAllPets } from '../../curriculum/curriculumRepository';
import { useGame } from '../../state/GameContext';
import { computeSpatialSentence, getNextUnlockableGift } from './treehouseLogic';
import { clampNormalized } from '../../shared/hooks/usePointerDrag';
import { CharacterIllustration, WordIllustration } from '../../shared/art/WordIllustration';
import { StorybookButton } from '../../shared/components/StorybookButton';
import { sfxEngine } from '../../core/audio/sfxEngine';
import { voiceEngine } from '../../core/audio/voiceEngine';

const FURNITURE_TO_WORD: Record<string, string> = {
  'furn-bed': 'bed',
  'furn-chair': 'chair',
  'furn-lamp': 'lamp',
  'furn-sofa': 'sofa',
  'furn-table': 'table',
  'furn-rug': 'rug',
};

export function TreehouseScreen({ onBack }: { onBack: () => void }) {
  const { state, dispatch } = useGame();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [spokenBanner, setSpokenBanner] = useState('Tap or drag to play!');

  const pets = getAllPets();
  const furniture = getAllFurniture();
  const nextGift = getNextUnlockableGift(state);
  const canOpenGift = nextGift !== null && (state.parentUnlockAll || state.totalStars >= nextGift.starCost);

  const visibleItems = state.treehouseLayout.filter((item) => {
    if (state.parentUnlockAll) return true;
    return item.kind === 'pet'
      ? state.unlockedPets.includes(item.itemId)
      : state.unlockedFurniture.includes(item.itemId);
  });

  const handleMove = (itemId: string, clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const norm = clampNormalized((clientX - rect.left) / rect.width, (clientY - rect.top) / rect.height, 0.1);
    const updated = state.treehouseLayout.map((p) =>
      p.itemId === itemId ? { ...p, x: norm.x, y: norm.y } : p
    );
    dispatch({ type: 'UPDATE_TREEHOUSE_LAYOUT', layout: updated });
  };

  const handleRelease = (itemId: string) => {
    setDraggingId(null);
    const item = state.treehouseLayout.find((p) => p.itemId === itemId);
    if (!item) return;
    if (item.kind === 'pet') {
      const petDef = pets.find((p) => p.id === itemId);
      const sentence = computeSpatialSentence(
        `The ${petDef?.species ?? 'pet'}`,
        { x: item.x, y: item.y },
        state.treehouseLayout,
        furniture
      );
      setSpokenBanner(sentence);
      void voiceEngine.speakText(sentence);
    } else {
      const furnDef = furniture.find((f) => f.id === itemId);
      if (furnDef) {
        setSpokenBanner(furnDef.phrase);
        void voiceEngine.speakWord(furnDef.audioKey, furnDef.phrase);
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-2 relative">
      <div className="flex items-center justify-between gap-2">
        <StorybookButton color="#FFE066" onClick={onBack}>
          <span>← Map</span>
        </StorybookButton>
        <div className="px-4 py-2 rounded-full bg-white border-[3px] border-[#382C4E] font-black text-base">
          {spokenBanner}
        </div>
        {nextGift && (
          <StorybookButton
            color={canOpenGift ? '#69DB7C' : '#FFFFFF'}
            disabled={!canOpenGift}
            onClick={() => {
              sfxEngine.play('fanfare');
              if (nextGift.kind === 'pet') dispatch({ type: 'UNLOCK_PET', petId: nextGift.id });
              else dispatch({ type: 'UNLOCK_FURNITURE', furnitureId: nextGift.id });
              setSpokenBanner(`Yay! ${nextGift.name}!`);
              void voiceEngine.speakText(nextGift.name);
            }}
          >
            <span>🎁 {nextGift.starCost} ⭐</span>
          </StorybookButton>
        )}
      </div>

      <div
        ref={stageRef}
        className="flex-1 rounded-[32px] border-4 border-[#382C4E] bg-gradient-to-b from-[#FFF3D6] to-[#E6CCB2] relative overflow-hidden"
      >
        {visibleItems.map((item) => {
          const isDragging = draggingId === item.itemId;
          return (
            <div
              key={item.itemId}
              style={{
                left: `${item.x * 100}%`,
                top: `${item.y * 100}%`,
                transform: 'translate(-50%, -50%)',
              }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDraggingId(item.itemId);
              }}
              onPointerMove={(e) => {
                if (isDragging) handleMove(item.itemId, e.clientX, e.clientY);
              }}
              onPointerUp={() => handleRelease(item.itemId)}
              className={`absolute cursor-grab active:cursor-grabbing ${isDragging ? 'scale-110 z-20' : 'z-10'}`}
            >
              {item.kind === 'pet' ? (
                <CharacterIllustration id={item.itemId} mood="happy" size={88} />
              ) : (
                <WordIllustration wordId={FURNITURE_TO_WORD[item.itemId] ?? 'bed'} size={92} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

Wire `treehouse` in `src/App.tsx`:
```tsx
import { TreehouseScreen } from './features/treehouse/TreehouseScreen';
// inside AppShell:
      {route.name === 'treehouse' && (
        <TreehouseScreen onBack={() => setRoute({ name: 'home' })} />
      )}
```

- [ ] **Step 4: Run tests**

Run: `pnpm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/features/treehouse src/App.tsx
git commit -m "feat: implement interactive Treehouse with pet hatching and spatial English sentences"
```

---

### Task 11: Capacitor Tri-Platform Config, Cloud Packaging Workflow, Audio Generation & Multi-Viewport Verification

**Files:**
- Create: `capacitor.config.ts`
- Create: `src/main.tsx` (add native `@capacitor/screen-orientation` landscape lock on boot)
- Create: `.github/workflows/build.yml`
- Test: `src/__tests__/viewportLayouts.test.tsx`

- [ ] **Step 1: Write failing multi-device landscape viewport test (`844x390` Android, `852x393` iPhone, `1024x768` iPad 4:3)**

Create `src/__tests__/viewportLayouts.test.tsx`:
```tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App';

const VIEWPORTS = [
  { name: 'Android Phone', width: 844, height: 390, expectedClass: 'compact' },
  { name: 'iPhone Landscape', width: 852, height: 393, expectedClass: 'compact' },
  { name: 'iPad 4:3', width: 1024, height: 768, expectedClass: 'medium' },
];

describe('Tri-platform landscape viewports', () => {
  it.each(VIEWPORTS)('renders HomeMap cleanly on $name ($width x $height)', ({ width, height, expectedClass }) => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: width });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: height });

    const { container } = render(<App />);
    const stage = container.querySelector('[data-device-class]');
    expect(stage?.getAttribute('data-device-class')).toBe(expectedClass);
    expect(screen.queryByTestId('portrait-rotate-hint')).not.toBeInTheDocument();
    expect(screen.getByText('Fruit Meadow')).toBeInTheDocument();
    expect(screen.getByText('Cozy Home')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify status**

Run: `pnpm test src/__tests__/viewportLayouts.test.tsx`
Expected: PASS (or refine if needed).

- [ ] **Step 3: Add `capacitor.config.ts`, update `src/main.tsx` for native landscape lock, create `.github/workflows/build.yml`, and generate offline `.m4a` clips**

Create `capacitor.config.ts`:
```ts
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.wordlingisland.app',
  appName: 'Wordling Island',
  webDir: 'dist',
  plugins: {
    ScreenOrientation: {
      lock: 'landscape',
    },
  },
  ios: {
    contentInset: 'always',
  },
};

export default config;
```

Update `src/main.tsx` to lock native screen orientation cleanly (ignored on desktop browser):
```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ScreenOrientation } from '@capacitor/screen-orientation';
import './core/theme/storybook.css';
import App from './App';

void ScreenOrientation.lock({ orientation: 'landscape' }).catch(() => {});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

Create `.github/workflows/build.yml`:
```yaml
name: Build Tri-Platform Packages
on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  test-and-web:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: 9
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm test
      - run: pnpm build
      - uses: actions/upload-artifact@v4
        with:
          name: web-dist
          path: dist

  android-apk:
    needs: test-and-web
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: 9
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 21
      - run: pnpm install --frozen-lockfile
      - run: pnpm add -D @capacitor/cli @capacitor/android
      - run: pnpm build
      - run: npx cap add android
      - run: |
          sed -i 's/android:name=".MainActivity"/android:name=".MainActivity" android:screenOrientation="sensorLandscape"/' android/app/src/main/AndroidManifest.xml
      - run: npx cap sync android
      - run: cd android && ./gradlew assembleDebug
      - uses: actions/upload-artifact@v4
        with:
          name: wordling-island-android-apk
          path: android/app/build/outputs/apk/debug/*.apk

  ios-ipados-archive:
    needs: test-and-web
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: 9
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm add -D @capacitor/cli @capacitor/ios
      - run: node tool/generate-audio.mjs
      - run: pnpm build
      - run: npx cap add ios
      - run: |
          /usr/libexec/PlistBuddy -c "Delete :UISupportedInterfaceOrientations" ios/App/App/Info.plist || true
          /usr/libexec/PlistBuddy -c "Add :UISupportedInterfaceOrientations array" ios/App/App/Info.plist
          /usr/libexec/PlistBuddy -c "Add :UISupportedInterfaceOrientations:0 string UIInterfaceOrientationLandscapeLeft" ios/App/App/Info.plist
          /usr/libexec/PlistBuddy -c "Add :UISupportedInterfaceOrientations:1 string UIInterfaceOrientationLandscapeRight" ios/App/App/Info.plist
          /usr/libexec/PlistBuddy -c "Delete :UISupportedInterfaceOrientations~ipad" ios/App/App/Info.plist || true
          /usr/libexec/PlistBuddy -c "Add :UISupportedInterfaceOrientations~ipad array" ios/App/App/Info.plist
          /usr/libexec/PlistBuddy -c "Add :UISupportedInterfaceOrientations~ipad:0 string UIInterfaceOrientationLandscapeLeft" ios/App/App/Info.plist
          /usr/libexec/PlistBuddy -c "Add :UISupportedInterfaceOrientations~ipad:1 string UIInterfaceOrientationLandscapeRight" ios/App/App/Info.plist
          /usr/libexec/PlistBuddy -c "Add :UIRequiresFullScreen bool true" ios/App/App/Info.plist || true
      - run: npx cap sync ios
      - run: |
          xcodebuild -workspace ios/App/App.xcworkspace -scheme App -configuration Release -sdk iphoneos -destination 'generic/platform=iOS' TARGETED_DEVICE_FAMILY="1,2" CODE_SIGNING_ALLOWED=NO build
```

- [ ] **Step 4: Generate offline `.m4a` clips locally and run full verification**

Run:
```bash
node tool/generate-audio.mjs
pnpm test
pnpm typecheck
pnpm build
```
Expected: All audio clips generated in `public/audio/en/*.m4a`, all tests PASS (including Zero-Chinese Guard and 3-viewport layout tests), zero TypeScript errors, `dist/` built cleanly.

- [ ] **Step 5: Commit**

```bash
git add capacitor.config.ts src/main.tsx src/__tests__/viewportLayouts.test.tsx .github/workflows/build.yml public/audio/en
git commit -m "feat: add Capacitor tri-platform config, CI packaging workflow, and offline audio clips"
```
