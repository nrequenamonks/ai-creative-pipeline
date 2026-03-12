# 🎨 DESIGN DOCUMENT
## AI Generative Creative Pipeline — Frontend UI

---

## 1. Design Philosophy

The UI follows **Google Material Design 3** principles: clean, purposeful, and accessible. The aesthetic is modern and professional — calm neutral backgrounds with bold, expressive Google Blue (`#1A73E8`) as the primary action color. Typography is set exclusively in **Google Fonts**.

---

## 2. Design System

### 2.1 Color Palette

| Role                  | Token                  | Value       |
|-----------------------|------------------------|-------------|
| Primary Action        | `--google-blue`        | `#1A73E8`   |
| Primary Hover         | `--google-blue-dark`   | `#1558B0`   |
| Background Surface    | `--surface`            | `#F8F9FA`   |
| Card / Panel          | `--card-bg`            | `#FFFFFF`   |
| Border                | `--border`             | `#DADCE0`   |
| Text Primary          | `--text-primary`       | `#202124`   |
| Text Secondary        | `--text-secondary`     | `#5F6368`   |
| Text Disabled         | `--text-disabled`      | `#BDC1C6`   |
| Success               | `--success`            | `#34A853`   |
| Warning               | `--warning`            | `#FBBC04`   |
| Error / Danger        | `--error`              | `#EA4335`   |
| Processing / Accent   | `--processing-blue`    | `#4285F4`   |

### 2.2 Typography

- **Font Family**: `Google Sans` (display) + `Roboto` (body) — loaded via Google Fonts CDN
- **Scale**:
  - Display / Hero: `48px`, weight `700`
  - Section Title: `22px`, weight `600`
  - Card Title: `16px`, weight `500`
  - Body: `14px`, weight `400`
  - Label / Caption: `12px`, weight `500`, `letter-spacing: 0.08em`

### 2.3 Spacing & Layout

- Base unit: `8px`
- Card border-radius: `12px`
- Modal border-radius: `16px`
- Primary button border-radius: `24px` (pill)
- Secondary button border-radius: `8px`
- Container max-width: `1280px`

### 2.4 Shadows & Elevation

- Level 1 (cards): `0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.08)`
- Level 2 (modals): `0 8px 24px rgba(0,0,0,0.18)`
- Hover lift: `0 4px 12px rgba(26,115,232,0.2)`

---

## 3. Pages & Components

### 3.1 Welcome / Landing Screen

> Inspired by: `.monks` style — minimal, impactful hero with feature highlights

**Layout:**
- Fixed top navbar: logo left, hamburger/menu right
- Hero section (full viewport height):
  - Eyebrow label pill: `• AI-POWERED CREATIVE WORKFLOW`
  - H1: **"Agentic Creative Pipeline"** (two-line, "Pipeline" in `--google-blue`)
  - Subtitle copy: one concise sentence
  - CTA buttons: `Start Creating →` (primary filled) + `Watch Demo` (secondary outlined)
- Feature strip (4 cards): Brief Analysis · Style Genesis · Asset Creation · Final QA
- Footer: minimal copyright line

**Micro-animations:**
- Hero text fades in with stagger on load
- Feature cards slide up on scroll (Intersection Observer)
- CTA button has a subtle pulse glow on hover

---

### 3.2 Dashboard — Runs / Jobs View

**Layout (top-down):**
1. **Top Navigation Bar**: Logo + search bar + `Generate New Asset` (primary CTA) + `Back to Home`
2. **Tab Bar**: All Jobs · Active · Completed
3. **Active Runs section**: Horizontal card row, counter badge `N ONGOING`
4. **Empty State**: Illustrated placeholder + `Start Generating` CTA
5. **History Table**: Asset Name · Status · Created · Actions

**Job Card States:**

| State       | Visual Indicator                              |
|-------------|-----------------------------------------------|
| Processing  | Blue shimmer banner, spinner, progress bar %  |
| Completed   | Green `COMPLETED` badge, thumbnail preview    |
| Failed      | Warning icon, error message, `Review & Retry` |

**Interactions:**
- Card hover lifts with shadow + border glow
- `View Assets` opens the asset detail view
- `Clone` duplicates the job configuration

---

### 3.3 Job Modal — Asset Generation

> Triggered from: "Generate New Asset" or any job card

**Modal structure (scrollable, not fullscreen):**

```
┌─────────────────────────────────────────────┐
│  🚀 Create New Asset Run              [×]   │
├─────────────────────────────────────────────┤
│  ⚙ Campaign Parameters                      │
│    Campaign Name  [input]                   │
│    Creative Focus / User Prompt  [textarea] │
├─────────────────────────────────────────────┤
│  ✦ Available Generations    [Generate All]  │
│                                             │
│  IMAGES (2 SLOTS)                           │
│  ┌──────────────┐  ┌──────────────┐         │
│  │  [img icon]  │  │  ⟳ PROCESSING│         │
│  │Generate Img 1│  │    ...       │         │
│  └──────────────┘  └──────────────┘         │
│                                             │
│  COPY HEADLINES (3 SLOTS)                   │
│  [ text area 1 ]  [ text area 2 ]           │
│  [ text area 3 ]                            │
│                                             │
│  VIDEO (2 SLOTS)                            │
│  ┌──────────────┐  ┌──────────────┐         │
│  │  [video icon]│  │  [video icon]│         │
│  └──────────────┘  └──────────────┘         │
├─────────────────────────────────────────────┤
│  [Discard Run]              [Save Asset Run]│
└─────────────────────────────────────────────┘
```

**Generation Slot States:**

| State     | Visual                                                    |
|-----------|-----------------------------------------------------------|
| Idle      | Dashed border card, icon + "Generate [Type] N" label     |
| Loading   | Solid border, spinner animation, "PROCESSING..." label   |
| Complete  | Thumbnail / text preview, download/retry icon            |
| Error     | Red tinted border, error icon, retry button              |

**Slot Types:**

- **Image slot**: Square dashed card, image icon placeholder → on load: spinner overlay → on complete: generated image fills card
- **Copy / Headline slot**: Text input area with character counter → on load: shimmer skeleton → on complete: AI text populates field
- **Video slot**: 16:9 ratio card, film icon → on load: spinner → on complete: video player thumbnail
- **Audio slot**: Waveform placeholder card → on load: equalizer animation → on complete: audio player bar

**Key UX Rules:**
- Modal **never closes** during generation — loading happens in-slot
- `Generate All` triggers all idle slots simultaneously
- Individual slot `Generate` buttons trigger only that slot
- `Save Asset Run` is disabled until at least one slot has a result
- `Discard Run` prompts a confirmation dialog before closing

---

## 4. Responsive Behavior

| Breakpoint | Behavior                                        |
|------------|-------------------------------------------------|
| `< 768px`  | Single-column layout, modal full-screen         |
| `768–1024px` | 2-col cards, modal 80% width                |
| `> 1024px` | 3-col cards (dashboard), modal max-width 860px  |

---

## 5. Accessibility

- All interactive elements have `aria-label` attributes
- Focus trapping inside open modals
- Color contrast ratios meet WCAG AA (4.5:1 minimum)
- Spinner animations respect `prefers-reduced-motion`
- Keyboard navigation: `Tab` through slots, `Esc` to attempt close

---

## 6. Animation Reference

| Element          | Animation                      | Duration | Easing          |
|------------------|-------------------------------|----------|-----------------|
| Page load hero   | `fadeInUp` + stagger           | 600ms    | `ease-out`      |
| Card hover       | `translateY(-4px)` + shadow   | 200ms    | `ease`          |
| Modal open       | `scale(0.95) → 1` + `opacity` | 250ms    | `cubic-bezier`  |
| Slot spinner     | `rotate 360deg` infinite       | 1000ms   | `linear`        |
| Slot shimmer     | `translateX(-100%→100%)`      | 1500ms   | `ease-in-out`   |
| Button CTA pulse | box-shadow glow pulse          | 2000ms   | `ease-in-out`   |
