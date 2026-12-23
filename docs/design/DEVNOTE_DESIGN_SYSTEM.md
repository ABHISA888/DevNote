# DevNote Design System — Phase 1 Foundations

> Architectural clarity, editorial restraint, and tactile craft for a developer notebook workspace.

## 1. Design Direction & Principles

DevNote synthesizes four complementary product craft principles without copying proprietary interfaces:

- **Precision & Hierarchy (Linear-inspired):** Tight hairline borders, restrained elevation, crisp tabular metadata, and clear keyboard/focus affordances.
- **Editorial Typography (Notion-inspired):** Thoughtful pairing of geometric sans (`Inter`) with warm editorial serif (`Newsreader`) for reflective brand accents and long-form hierarchy.
- **Restraint & Negative Space (Apple-inspired):** Generous breathing room, disciplined contrast, and zero decorative noise.
- **Deliberate Brand Character (Arc-inspired):** Warm mineral neutrals (Ivory, Warm Stone, Obsidian, Graphite) balanced with Muted Forest Green and subtle Champagne craft accents.

### Strict Visual Guardrails

- **No** neon AI gradients, purple/pink glow effects, or gradient text treatments.
- **No** floating decorative shapes, excessive glassmorphism, giant drop shadows, or unnecessary badge clutter.
- **No** generic AI illustrations, robot icons, circuit boards, or sparkle motifs.
- **Champagne (`#C5A477`) is strictly a restrained accent** (pen silhouette, subtle hairlines, editorial markers) — **never** the primary CTA button fill.

---

## 2. Brand Logo & Wordmark

### Concept & Construction (`64 × 64` Architectural Grid)

The DevNote mark fuses a capital **`D`** with a hardcover notebook and minimal writing instrument:

1. **Notebook `D` Cover:** Outer rounded-left/curved-right path (`M13 10 H30 C44 10 52 18.5 52 32 C52 45.5 44 54 30 54 H13...`) with `4px` stroke weight (`4.6px` at `<= 20px` for optical crispness at `16px`).
2. **Integrated Spine:** Vertical binding rule (`M20 11.5 V52.5`) anchoring the left edge.
3. **Subtle Page Lines:** Horizontal ruled strokes (`#46685B` light / `#6D9787` dark). Automatically simplifies from 3 lines to 2 wider-spaced lines at `<= 20px` so `16px` favicons and inline icons remain crisp.
4. **Minimal Pen Element:** 45-degree geometric nib and barrel nestled cleanly inside the lower-right counter (`#C5A477` in `brand` mode; `currentColor` in `monochrome` mode).

### Components & API

Implemented in `client/src/components/brand/`:

- `DevNoteMark` (`size`, `variant="brand" | "monochrome"`, `tone="auto" | "light" | "dark"`, `animated`, `reducedMotion`, `decorative`)
- `DevNoteWordmark` (`size="xs" | "sm" | "md" | "lg" | "xl"`, `variant`, `tone`, `animated`, `reducedMotion`)
- `DevNoteLogo` (combines mark + wordmark; supports `layout="horizontal" | "stacked"`, `showWordmark`, `markSize`)
- Static SVG asset: `client/public/devnote-mark.svg`

### Size & Usage Guidelines

| Size Token | Mark Size | Intended Context |
| --- | --- | --- |
| `xs` | `16px` | Browser favicon, inline breadcrumbs, compact badges |
| `sm` | `24px` | Collapsed sidebar, secondary toolbars |
| `md` | `32px` | Top navigation, standard app headers |
| `lg` | `48px` | Auth headers, empty-state headers |
| `xl` | `120px` | Editorial showcase, marketing/splash anchor |

- Maintain clear space equal to at least **25% of mark width** around the logo.
- Use `variant="monochrome"` when placing the mark over tinted surfaces, print, or constrained high-contrast contexts.

### Motion Choreography (~1.2s) & Reduced Motion

When `animated={true}` and `prefers-reduced-motion: no-preference`:

1. `0ms – 520ms`: Notebook `D` cover stroke draws (`stroke-dashoffset`).
2. `260ms – 660ms`: Spine and page rules draw sequentially.
3. `540ms – 920ms`: Minimal pen reveals with a subtle `5px` diagonal settle (`opacity` + `transform`).
4. `760ms – 1180ms`: Wordmark enters smoothly (`opacity` + `6px` horizontal settle).

Under `@media (prefers-reduced-motion: reduce)` or `reducedMotion={true}`, all animations are bypassed and the complete mark/wordmark renders immediately in its final state (`opacity: 1`, `stroke-dashoffset: 0`, `transform: none`).

---

## 3. Color System & Semantic Tokens

Defined in `client/src/styles/tokens.css` and mirrored in `client/tailwind.config.js` under `dn.*`.

### Core Brand Palette

| Name | Hex | Role |
| --- | --- | --- |
| **Obsidian** | `#101413` | Dark canvas background; light primary ink |
| **Graphite** | `#202622` | Dark elevated surface |
| **Muted Forest** | `#46685B` | Light primary interactive action (`#6D9787` in dark) |
| **Champagne** | `#C5A477` | Restrained decorative/editorial accent (`#7D5E36` for light text) |
| **Warm Stone** | `#E4E1D9` | Light muted surface and subtle dividers |
| **Ivory** | `#F8F7F4` | Light canvas background; dark primary ink |

### Verified Contrast Matrix (WCAG AA / AAA)

| Semantic Pairing | Light Contrast | Dark Contrast | Target |
| --- | --- | --- | --- |
| Primary text on Canvas (`#101413`/`#F8F7F4`) | **17.32:1** | **17.32:1** | WCAG AAA |
| Secondary text on Canvas/Surface | **8.97:1** | **8.96:1** | WCAG AAA |
| Muted text on Canvas/Surface | **5.81:1** | **5.33:1** | WCAG AA |
| Primary Button Ink on Primary Fill | **5.78:1** (`#F8F7F4` on `#46685B`) | **5.68:1** (`#101413` on `#6D9787`) | WCAG AA |
| Input / Control Border (`--dn-border-strong`) | **3.58:1** | **3.26:1** | WCAG 1.4.11 (>= 3:1) |
| Champagne Accent Text | **5.56:1** (`#7D5E36` on `#F8F7F4`) | **7.91:1** (`#C5A477` on `#101413`) | WCAG AA / AAA |

### Theme Switching

- `<meta name="color-scheme" content="light dark">` and an early `<head>` script in `client/index.html` prevent flash of un-themed content.
- `ThemeProvider` (`client/src/context/ThemeContext.jsx`) supports `'light'`, `'dark'`, and `'system'`, toggling `.dark` on `<html>` and syncing `document.documentElement.style.colorScheme`.

---

## 4. Typography Scale

| Role | Family | Size / Line Height | Tracking |
| --- | --- | --- | --- |
| Display (`--dn-text-4xl`) | `Inter` / `Newsreader` | `2.75rem` (44px) / `1.1` | `-0.03em` |
| Page Title (`--dn-text-3xl`) | `Inter` | `2rem` (32px) / `1.18` | `-0.025em` |
| Section Heading (`--dn-text-2xl`) | `Inter` | `1.5rem` (24px) / `1.25` | `-0.02em` |
| Card Title (`--dn-text-lg`) | `Inter` | `1.125rem` (18px) / `1.35` | `-0.015em` |
| Body (`--dn-text-sm` / `base`) | `Inter` | `0.875rem–1rem` / `1.5–1.6` | `0` |
| Metadata / Label (`--dn-text-xs`) | `Inter` | `0.75rem` (12px) / `1.4` | `0.01em`–`0.06em` |
| Code / Env Keys | `JetBrains Mono` | `0.75rem–0.875rem` | `0` |

Use `tabular-nums` on counts, timestamps, and progress metrics.

---

## 5. Spacing, Borders & Radii

- **Base unit:** `4px` (`--dn-space-1` = `0.25rem`, through `--dn-space-16` = `4rem`).
- **Radii:**
  - `--dn-radius-sm`: `4px` (badges, micro controls)
  - `--dn-radius-md`: `6px` (buttons, inputs, nav items)
  - `--dn-radius-lg`: `8px` (large buttons, icon tiles)
  - `--dn-radius-xl`: `12px` (dialogs, cards, empty states)
- **Elevation:** 1px hairline borders (`--dn-border-subtle`, `--dn-border-default`) paired with restrained `--dn-shadow-xs` / `--dn-shadow-sm`.

---

## 6. Motion Principles

- **Durations:** `--dn-duration-fast` (`120ms` micro-hover/focus), `--dn-duration-base` (`200ms` state transitions), `--dn-duration-slow` (`320ms` layout transitions), `--dn-duration-logo` (`1200ms` brand mark reveal).
- **Easing:** `--dn-ease-standard: cubic-bezier(0.22, 1, 0.36, 1)` for entrances/settling; `--dn-ease-exit: cubic-bezier(0.4, 0, 1, 1)` for dismissals.
- **Compositor-first:** Animate `opacity`, `transform`, and SVG `stroke-dashoffset` rather than layout geometry (`width`, `top`, `left`).

---

## 7. Reusable Primitives (`client/src/components/ui/` & `common/`)

- **`Button`:** Variants `primary` (Muted Forest), `secondary`, `outline`, `ghost`, `danger`; sizes `sm`, `md`, `lg`, `icon`; accessible `loading` (`aria-busy`) and focus ring.
- **`Input` & `Textarea`:** Explicit `<label>` linkage, `aria-invalid`, `aria-describedby`, `3:1+` border contrast, icon + message error states (never color alone).
- **`Dialog`:** Built on native `<dialog>` with `showModal()`, `aria-labelledby`, `closedby` + Safari outside-click fallback, `overscroll-behavior: contain` on `:modal` and `::backdrop`.
- **`Tooltip`:** Keyboard (`Focus`/`Escape`) + hover accessible `role="tooltip"` with `aria-describedby`.
- **`NavItem`:** Active left indicator bar, `aria-current="page"`, collapsed rail mode, optional tabular badge.
- **`Loader`, `EmptyState`, `ErrorState`:** Tokenized loading (`role="status"`), empty, and error (`role="alert"`) views preserving existing component props.

---

## 8. Accessibility & Responsive Rules

- **Keyboard & Focus:** Every interactive primitive exposes `:focus-visible` with a 2px offset ring (`--dn-focus-ring`).
- **Forced Colors Mode:** `@media (forced-colors: active)` provides `ButtonText` borders and `Highlight` focus outlines so components remain legible in Windows High Contrast mode.
- **Breakpoints:** Mobile-first Tailwind defaults (`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`); interactive targets maintain >= `32px` (`h-8`) compact or `36px–44px` (`h-9`–`h-11`) standard height.
