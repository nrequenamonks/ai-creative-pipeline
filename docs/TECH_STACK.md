# 🛠 TECH STACK DOCUMENT
## AI Generative Creative Pipeline — Frontend

---

## 1. Guiding Principles

- **React + TypeScript** — component-driven architecture with full type safety
- **Tailwind CSS v3** — utility-first styling, fully configurable design tokens
- **Google-native** — fonts and icon system from Google's ecosystem
- **Webhook-first** — frontend calls n8n webhooks directly; no custom backend in the primary path
- **Vite** — blazing-fast dev server and build tool (replaces CRA)

---

## 2. Core Stack

| Layer        | Technology                       | Version | Rationale                                         |
|--------------|----------------------------------|---------|---------------------------------------------------|
| Framework    | **React**                        | 18.x    | Component model, hooks, concurrent features       |
| Language     | **TypeScript**                   | 5.x     | Type safety across all components and API shapes  |
| Styling      | **Tailwind CSS**                 | 3.x     | Utility-first, config-driven, zero runtime CSS    |
| Build Tool   | **Vite**                         | 5.x     | Fast HMR, minimal config, ESM native              |
| Routing      | **React Router DOM**             | 6.x     | Client-side routing (Welcome → Dashboard)         |
| State        | **Zustand**                      | 4.x     | Lightweight global store for jobs + slot states   |
| HTTP Client  | **Native Fetch API**             | —       | No extra dependency needed for webhook calls      |
| Icons        | **Material Icons (Google)**      | Latest  | Via CDN or `@mui/icons-material` npm package      |

---

## 3. Typography & Design Tokens

### Google Fonts Setup

```html
<!-- index.html <head> -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;600;700&family=Roboto:wght@300;400;500&display=swap"
  rel="stylesheet"
/>
```

### Tailwind Theme Extension (`tailwind.config.ts`)

```ts
import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Google Sans"', 'Roboto', 'sans-serif'],
        body: ['Roboto', 'sans-serif'],
      },
      colors: {
        google: {
          blue:       '#1A73E8',
          'blue-dark':'#1558B0',
          green:      '#34A853',
          yellow:     '#FBBC04',
          red:        '#EA4335',
        },
        surface: '#F8F9FA',
        card:    '#FFFFFF',
        border:  '#DADCE0',
        text: {
          primary:   '#202124',
          secondary: '#5F6368',
          disabled:  '#BDC1C6',
        },
      },
      borderRadius: {
        card:   '12px',
        modal:  '16px',
        pill:   '24px',
      },
      boxShadow: {
        card:   '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.08)',
        modal:  '0 8px 24px rgba(0,0,0,0.18)',
        hover:  '0 4px 12px rgba(26,115,232,0.2)',
      },
      keyframes: {
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        spin: {
          to: { transform: 'rotate(360deg)' },
        },
        pulse: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(26,115,232,0.4)' },
          '50%':      { boxShadow: '0 0 0 8px rgba(26,115,232,0)' },
        },
      },
      animation: {
        shimmer:    'shimmer 1.5s ease-in-out infinite',
        fadeInUp:   'fadeInUp 0.6s ease-out both',
        'spin-slot':'spin 1s linear infinite',
        pulse:      'pulse 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
```

---

## 4. Project File Structure

```
01_UI/
├── docs/                          # Planning documents & JSON schemas
│   ├── DESIGN.md
│   ├── TECH_STACK.md
│   ├── BACKEND.md
│   └── example.json
│
├── public/
│   └── favicon.svg
│
├── src/
│   ├── main.tsx                   # React entry point
│   ├── App.tsx                    # Router + layout shell
│   │
│   ├── pages/
│   │   ├── Welcome.tsx            # Landing / hero screen
│   │   └── Dashboard.tsx          # Jobs / Runs view
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.tsx
│   │   │   └── Footer.tsx
│   │   ├── dashboard/
│   │   │   ├── JobCard.tsx        # Individual run card (Processing/Done/Error)
│   │   │   ├── JobHistory.tsx     # History table
│   │   │   └── EmptyState.tsx
│   │   └── modal/
│   │       ├── JobModal.tsx       # Main modal wrapper
│   │       ├── SlotImage.tsx      # Image generation slot
│   │       ├── SlotCopy.tsx       # Copy / headline slot
│   │       ├── SlotVideo.tsx      # Video generation slot
│   │       └── SlotAudio.tsx      # Audio generation slot
│   │
│   ├── store/
│   │   ├── jobStore.ts            # Zustand store for all jobs
│   │   └── slotStore.ts           # Zustand store for slot states
│   │
│   ├── hooks/
│   │   ├── useGeneration.ts       # Webhook trigger + slot state machine
│   │   └── useLocalStorage.ts     # Persist jobs across sessions
│   │
│   ├── types/
│   │   ├── job.ts                 # Job, Run, Status enums
│   │   └── generation.ts          # Slot types, request/response shapes
│   │
│   ├── config/
│   │   └── webhooks.ts            # n8n webhook URL constants
│   │
│   └── utils/
│       ├── id.ts                  # ID generation helpers
│       └── time.ts                # Relative time formatting
│
├── index.html
├── tailwind.config.ts
├── vite.config.ts
├── tsconfig.json
└── package.json
```

---

## 5. TypeScript Types

```ts
// src/types/generation.ts

export type GenerationType = 'image' | 'copy' | 'video' | 'audio';
export type SlotStatus = 'idle' | 'loading' | 'complete' | 'error';

export interface SlotState {
  id: string;
  type: GenerationType;
  index: number;
  status: SlotStatus;
  output?: GenerationOutput;
  error?: { code: string; message: string };
}

export interface GenerationOutput {
  // Image / Video
  url?: string;
  base64?: string;
  driveFileId?: string;
  driveFileName?: string;
  // Copy
  text?: string;
  variations?: string[];
  // Audio
  duration?: number;
  voice?: string;
}

// src/types/job.ts
export type JobStatus = 'processing' | 'completed' | 'failed';

export interface Job {
  id: string;
  campaignName: string;
  prompt: string;
  status: JobStatus;
  progress?: number;
  slots: SlotState[];
  createdAt: string;
  completedAt?: string;
}
```

---

## 6. State Management (Zustand)

```ts
// src/store/slotStore.ts
import { create } from 'zustand';
import type { SlotState, GenerationOutput } from '../types/generation';

interface SlotStore {
  slots: Record<string, SlotState>;
  setSlotLoading: (slotId: string) => void;
  setSlotComplete: (slotId: string, output: GenerationOutput) => void;
  setSlotError: (slotId: string, error: { code: string; message: string }) => void;
  resetSlot: (slotId: string) => void;
}

export const useSlotStore = create<SlotStore>((set) => ({
  slots: {},
  setSlotLoading: (slotId) =>
    set((s) => ({ slots: { ...s.slots, [slotId]: { ...s.slots[slotId], status: 'loading' } } })),
  setSlotComplete: (slotId, output) =>
    set((s) => ({ slots: { ...s.slots, [slotId]: { ...s.slots[slotId], status: 'complete', output } } })),
  setSlotError: (slotId, error) =>
    set((s) => ({ slots: { ...s.slots, [slotId]: { ...s.slots[slotId], status: 'error', error } } })),
  resetSlot: (slotId) =>
    set((s) => ({ slots: { ...s.slots, [slotId]: { ...s.slots[slotId], status: 'idle', output: undefined, error: undefined } } })),
}));
```

---

## 7. Webhook Hook

```ts
// src/hooks/useGeneration.ts
import { useSlotStore } from '../store/slotStore';
import { WEBHOOK_URLS } from '../config/webhooks';
import type { GenerationType } from '../types/generation';

interface TriggerOptions {
  slotId: string;
  type: GenerationType;
  prompt: string;
  jobId: string;
  campaignName: string;
  slotIndex: number;
}

export function useGeneration() {
  const { setSlotLoading, setSlotComplete, setSlotError } = useSlotStore();

  const trigger = async (opts: TriggerOptions) => {
    setSlotLoading(opts.slotId);
    try {
      const res = await fetch(WEBHOOK_URLS[opts.type], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(opts),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.status === 'error') setSlotError(opts.slotId, data.error);
      else setSlotComplete(opts.slotId, data.output);
    } catch (err: unknown) {
      setSlotError(opts.slotId, {
        code: 'NETWORK_ERROR',
        message: err instanceof Error ? err.message : 'Unknown error',
      });
    }
  };

  return { trigger };
}
```

---

## 8. Scaffolding the Project

```bash
# In 01_UI/ — scaffold a new Vite + React + TS project
npm create vite@latest . -- --template react-ts

# Install dependencies
npm install
npm install react-router-dom zustand
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Start dev server
npm run dev
# → http://localhost:5173
```

---

## 9. Browser Support

| Browser        | Minimum Version | Notes                              |
|----------------|-----------------|------------------------------------|
| Chrome         | 90+             | Primary target                     |
| Edge           | 90+             | Chromium-based, full support       |
| Firefox        | 85+             | Full support                       |
| Safari         | 14+             | Test `backdrop-filter` support     |
| Mobile Chrome  | Latest          | Responsive modal tested on Android |

---

## 10. Performance Targets

| Metric                    | Target      |
|---------------------------|-------------|
| First Contentful Paint    | < 1.5s      |
| Largest Contentful Paint  | < 2.5s      |
| JS Bundle (gzipped)       | < 150KB     |
| CSS (Tailwind purged)     | < 20KB      |
| Lighthouse Score          | ≥ 90        |
