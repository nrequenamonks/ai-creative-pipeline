# Creative Pipeline — Design System

## Direction
**User**: Creative producers and campaign managers running batch AI generation.
**Task**: Scan job status, trigger generation, review assets without losing context.
**Feel**: Calm creative studio — controlled, professional, fast. Like a broadcast control room meets a production suite.

## Depth Strategy
**Layered shadows** (Stripe/Mercury approach). The ONLY elevation tool. No flat borders, no dramatic shadows.

```
shadow-card:  0 0 0 0.5px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04), 0 2px 6px rgba(0,0,0,0.03)
shadow-hover: 0 0 0 0.5px rgba(26,115,232,0.15), 0 2px 4px rgba(0,0,0,0.06), 0 4px 12px rgba(0,0,0,0.06)
shadow-modal: 0 0 0 0.5px rgba(0,0,0,0.08), 0 4px 8px rgba(0,0,0,0.06), 0 12px 32px rgba(0,0,0,0.10), 0 24px 64px rgba(0,0,0,0.06)
```

Borders where used (non-structural): `0.5px solid rgba(0,0,0,0.08)` — never `1px solid #e2e8f0`.

## Signature Element
**The Film Rail** — a luminous sweep across job cards in processing state. A 2px bar at the top of the card thumbnail with an animated gradient sweep. Not a progress bar. It signals *something is being made*, like film rolling through a projector gate.

```css
.film-rail {
  height: 2px;
  background: linear-gradient(90deg, transparent, #1A73E8, #4285F4, #1A73E8, transparent);
  background-size: 200% 100%;
  animation: filmSweep 2s ease-in-out infinite;
}
```

## Color Palette
```
page background:   #F6F7F9   — cool-neutral, not pure white
card surface:      #FFFFFF   — white, elevated by shadow
header surface:    rgba(246,247,249,0.92) + blur — same hue, not contrast
FAFBFC:            #FAFBFC   — modal footer, table header rows (slightly recessed)
inset/recessed:    rgba(0,0,0,0.03) — for input fields, empty state bg
brand:             #1A73E8   — Google Blue, used ONLY for action/primary
brand-light:       #EEF3FD   — icon containers, active state bg
semantic-success:  #34A853
semantic-error:    #EA4335
```

## Text Hierarchy (4 levels)
```
ink-1: #1A1D23  — primary, maximum contrast
ink-2: #4A5061  — secondary, supporting
ink-3: #7C8399  — tertiary, metadata
ink-4: #B4BACA  — muted, disabled, table headers
```

## Typography
- **Headlines**: Google Sans, fontWeight 700, letterSpacing -0.03em
- **UI labels**: Google Sans, fontWeight 500-600, letterSpacing -0.01em to -0.015em
- **Data/IDs**: Roboto Mono, tabular-nums — class: `font-data`
- **Body/support**: fontSize 12-13px (not 14+, keeps density professional)

## Spacing
Base unit: 4px. Cards: 16px padding. Section gaps: 24-32px. Component gaps: 8-12px.

## Navigation
Same background as page canvas (#F6F7F9 or rgba equivalent) + `0.5px solid rgba(0,0,0,0.09)` border.
**Never** different colored navbars.

## Component Patterns

### Cards
- `border-radius: 12px`
- White surface, shadow-card elevation
- Shadow upgrades on hover (not border changes)
- Film-rail sits inside the thumbnail area padding-inset

### Status Indicators
- `6px` dot + status word ONLY — never pill badges with background fills
- Dot color: brand blue (active), #34A853 (success), #EA4335 (error)

### Tab Navigation
- Segmented control: pill group on `rgba(0,0,0,0.05)` bg, active tab = white with shadow-card
- Not underline tabs

### Inputs / Form Controls
- Background: `rgba(0,0,0,0.03)` (inset/darker than surface — signals "type here")
- Border: `0.5px solid rgba(0,0,0,0.10)`
- Focus: border → `#1A73E8`, box-shadow → `0 0 0 3px rgba(26,115,232,0.10)`
- Radius: 8px

### Empty State
- Background: `rgba(0,0,0,0.02)` + `1px dashed rgba(0,0,0,0.09)` — recessed, not a white card
- Icon in `#EEF3FD` container (14px radius square)

### Modal Footer
- Background: `#FAFBFC` — slightly recessed vs white modal body
- Top border: `0.5px solid rgba(0,0,0,0.08)`

## Rejected Defaults
1. **Blue pill status badges** → dot + word label
2. **Flat white cards on gray bg** → layered shadow elevation
3. **Decorative icon clutter** → icons only where removing them loses meaning
4. **Underline tabs** → segmented control
5. **Colored nav** → same-surface nav with border-only separation
