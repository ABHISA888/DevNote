# DevNote Design System — Midnight Studio (V2)

> High-precision dark-first developer command center inspired by Linear, Raycast, Framer, and Vercel craft principles.

## 1. Design Direction & Principles

- **Precision & Information Hierarchy (Linear-inspired):** Hairline `1px` structural borders, tight command density, tabular monospace metadata, and clear keyboard/focus affordances.
- **Command-Center Ergonomics (Raycast-inspired):** Purposeful action grouping, rapid filtering/sorting, and zero ornamental clutter.
- **Tactile Spatial Clarity (Framer / Vercel-inspired):** Asymmetric 12-column composition, crisp surface contrast layering (`#08090D` canvas -> `#13141C` surface -> `#20212B` elevated), and restrained compositor motion.

### Visual Guardrails

- **No** neon AI gradients, glowing card borders, or gradient text headings.
- **No** repetitive equal-box KPI grids, oversized empty cards, or decorative text without functional value.
- **Use violet (`#8B5CF6` / `#B9A4FF` dark, `#6741D9` light) purposefully** for primary creation actions, active workspace indicators, and keyboard focus rings.

---

## 2. Brand Logo & Wordmark

Implemented in `client/src/components/brand/` (`DevNoteMark`, `DevNoteWordmark`, `DevNoteLogo`) and `client/public/devnote-mark.svg`:

- **Notebook `D` Cover:** Rendered in `--dn-text-primary` (`#F5F6FA` dark / `#171823` light).
- **Ruled Page Lines:** Rendered in `--dn-brand-primary` (`#8B5CF6` dark / `#6741D9` light).
- **Minimal Pen Nib:** Rendered in `--dn-accent-highlight` (`#B9A4FF` dark / `#8B5CF6` light).

---

## 3. Midnight Studio Color System

Defined in `client/src/styles/tokens.css` and mirrored in `client/tailwind.config.js` under `dn.*`.

### Dark Mode (Default when no saved theme preference exists)

| Token | Hex | Role |
| --- | --- | --- |
| `--dn-bg-canvas` | `#08090D` | Primary application canvas |
| `--dn-bg-surface` | `#13141C` | Cards, panels, sidebar, header |
| `--dn-bg-elevated` | `#20212B` | Interactive rows, inputs, elevated controls |
| `--dn-border-subtle` | `#292B36` | Hairline structural borders and dividers |
| `--dn-text-primary` | `#F5F6FA` | Headings, active labels, primary values |
| `--dn-text-secondary` | `#A0A3B3` | Descriptions, secondary metadata |
| `--dn-brand-primary` | `#8B5CF6` | Active indicators, focus rings, icons (`#7C3AED` button fill for `5.70:1` WCAG AA text contrast) |
| `--dn-accent-highlight` | `#B9A4FF` | High-contrast violet text accents (`8.58:1` on `#13141C`) |

### Light Mode

| Token | Hex | Role |
| --- | --- | --- |
| `--dn-bg-canvas` | `#F5F6FA` | Primary canvas background |
| `--dn-bg-surface` | `#FFFFFF` | Cards, panels, sidebar, header |
| `--dn-border-subtle` | `#E8E9F0` | Hairline borders and dividers |
| `--dn-text-primary` | `#171823` | Headings and primary values (`17.63:1` on `#FFFFFF`) |
| `--dn-text-secondary` | `#686B7D` | Descriptions and metadata (`5.27:1` on `#FFFFFF`) |
| `--dn-brand-primary` | `#6741D9` | Primary CTA fill and active highlights (`6.30:1` with `#FFFFFF`) |

### Theme Persistence

- `ThemeProvider` (`client/src/context/ThemeContext.jsx`) and the anti-FOUC script in `client/index.html` preserve any saved `localStorage.theme` (`'light'`, `'dark'`, or `'system'`), defaulting to `'dark'` only when no preference is stored.

---

## 4. Typography & Layout Standards

- **Sans (`Inter`)** for UI navigation, commands, descriptions, and headings with negative tracking (`-0.02em` to `-0.03em`).
- **Mono (`JetBrains Mono`)** with `tabular-nums` for workspace metrics, dates, status tags, keyboard hints, and technology stack tags.
- **Asymmetric 12-Column Dashboard Composition:**
  1. Compact Command Header + inline primary actions (`New Project`, `Import GitHub`).
  2. Unified Hairline Metrics Strip (real backend project & task counts via `CountUp`).
  3. `8`-column Primary Work Area (`Continue Working` active workspace focus + `Project Browser` with filter/sort and Motion `layout` Grid/List switch) paired with `4`-column Secondary Decision Rail (`Command Center`, `Upcoming Deadlines`, `Pinned Projects`, real `Recent Activity`).

---

## 5. Motion & Accessibility

- Centralized durations and springs in `client/src/styles/motion.css`, reusing React Bits (`BlurText`, `CountUp`, `SpotlightCard`, `Magnet`) powered by `motion/react`.
- Respects `prefers-reduced-motion: reduce`, `:focus-visible` outlines (`--dn-border-focus`), and `@media (forced-colors: active)`.
