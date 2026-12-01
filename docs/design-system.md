# SkillSwap design system

**Status: approved 2026-11-17.** The live tokens are in `client/src/index.css`; keep this file and that block in sync.

This direction follows the rules of the Taste Skill (`design-taste-frontend`, kind `software`), installed as the `taste-skill@taste-skill` plugin. The values were picked by hand against its rules (not dealt by its `start.mjs`) and approved as-is.

## Direction in one line

A warm, paper-like workspace: mostly neutral, one deep evergreen accent, a serif for big headings and a clean sans for everything else. It should feel like a well-run community notice board, not a startup dashboard.

**Why it fits:** SkillSwap is about people trusting each other. Warm neutrals and a serif display face feel human. Evergreen suggests growth and "go", which suits learning. It also stays clear of the violet/blue gradient look most AI-built apps share.

## Colour

The interface stays 90–95% neutral. Colour comes from user photos and status, not decoration.

| Token | Value | Use |
|---|---|---|
| `--ink` | `#1C1A17` | Text, icons, button borders. Warm near-black, never `#000` |
| `--ink-muted` | `#6B655C` | Labels, dates, meta only (≈5.5:1 on `--g-main`). Never paragraphs |
| `--line` | `rgba(28, 26, 23, 0.14)` | 1px hairlines, card and input borders |
| `--g-main` | `#FAF8F4` | Page background |
| `--g-alt` | `#F2EFE8` | Alternate section background, sidebars, input fills |
| `--g-surface` | `#FFFFFF` | Cards and panels |
| `--g-dark` | `#1C1A17` | Footer and one dark band on the landing page |
| `--accent` | `#1F6F54` | Primary button, links, focus ring, selected state, small marks. Under 3% of a screen |
| `--accent-hover` | `#185A44` | Primary button hover (accent stepped toward ink) |
| `--accent-soft` | `#E3EFE9` | Selected chips, "accepted" badge background |
| `--on-accent` | `#FFFFFF` | Text on accent (≈6:1) |

Status colours (badges only, always with a text label, never colour alone):

| Status | Text | Background |
|---|---|---|
| Pending | `#8A5A0B` | `#F7EDD8` |
| Accepted / upcoming | `#1F6F54` | `#E3EFE9` |
| Rejected | `#9C3A2B` | `#F6E3DF` |
| Completed | `#6B655C` | `#ECE8E0` |

Stars (ratings): filled `#B7791F`, empty `--line`.

Banned: violet/lavender, gradients, glass/blur, glows, shadows on buttons.

## Typography

Fonts from Google Fonts:

- **Display:** Instrument Serif 400. Only for `h1` and `h2` (landing hero, page titles, big section headings).
- **UI and body:** Instrument Sans 400 / 500 / 600. Everything else, including `h3`, buttons, labels and numbers (`font-variant-numeric: tabular-nums` for ratings and dates).

| Token | Desktop | Phone | Font / weight |
|---|---|---|---|
| `--t-h1` | 56px / 1.05 | 40px | Serif 400, tracking -0.01em |
| `--t-h2` | 36px / 1.15 | 28px | Serif 400 |
| `--t-h3` | 20px / 1.3 | 18px | Sans 600, tracking -0.01em |
| `--t-lead` | 19px / 1.55 | 17px | Sans 400 |
| `--t-body` | 16px / 1.6 | 16px | Sans 400 |
| `--t-small` | 14px / 1.5 | 14px | Sans 400, meta only |
| `--t-label` | 13px / 1.4 | 13px | Sans 500 |
| `--t-stat` | 32px / 1 | 28px | Sans 600 (rating number, counts) |

Rules: sentence case everywhere, no all-caps or tracked labels, nothing under 13px, reading text 16px+, lines at most ~62 characters, italic only for quoted reviews.

## Spacing

One scale for every margin, padding and gap:

| Token | `--s-1` | `--s-2` | `--s-3` | `--s-4` | `--s-5` | `--s-6` | `--s-7` | `--s-8` | `--s-9` | `--s-10` |
|---|---|---|---|---|---|---|---|---|---|---|
| px | 4 | 8 | 12 | 16 | 24 | 32 | 48 | 64 | 96 | 128 |

- Page width: `.wrap` max 1280px, side gutter 80px desktop / 24px phone (`--gut`).
- Grid: 12 columns, 24px gap (12px under 640px).
- Heading to content: 48px (32px phone). Cards 24px apart (12px phone).
- Landing sections: top padding 120 / 96 phone, bottom 72 / 48 phone. App pages: 48px top.

## Layout style

- **App shell:** fixed, opaque top nav, 72px tall (56 phone), white with a 1px bottom hairline. Logo left, 4–5 one-word links (Matches, Requests, Sessions, Profile), one primary button right. No blur, no shrink-on-scroll, no floating pill.
- **App pages:** title row (`h2` serif + one action) then content on the 12-column grid. Profile = 4 cols summary / 8 cols details. Matches = 3-up card grid. Dashboard and sessions = full-width lists in `.rows`.
- **Landing page:** hero split (copy left, live product preview of match cards right), then a large "app frame" showing the matches screen, two feature sections in different layouts, a dark band, footer.
- Max two boxes deep (a card inside a section is fine; a card inside a card is not).

## Components

| Component | Style |
|---|---|
| Radius | `round` set: 10px (buttons, inputs, chips), 16px (cards), 24px (big panels, app frame) |
| Button, primary | Solid `--accent`, white label, 44px tall, 16px label 500, 24px side padding. One per view |
| Button, secondary | `--g-surface` with 1px `--ink` border at 20%, ink label. Never ghost, gradient or shadow |
| Card | `--g-surface`, 1px `--line`, radius 16, padding 24, no shadow. Linked card hover: lift 2px + darker border |
| Skill chip | 32px tall, radius 10, `--g-alt` fill, 13px label. "Teaches" chips solid ink outline, "wants to learn" chips dashed outline. Selected = `--accent-soft` + accent text |
| Avatar | Round photo, 1px `--line` ring. Sizes 32 / 48 / 96. Fallback: initials on `--g-alt` |
| Status badge | Pill, 24px tall, 13px label 500, colours from the status table |
| Input | 48px tall, `--g-surface`, 1px `--line`, radius 10, label 14px above, focus 2px `--accent` ring |
| Stars | 16px (cards) / 20px (profile), with the number next to them |
| Match score | Small ring or bar in `--accent` plus the text "3 skills in common" |
| Icons | Lucide, 1.5px stroke, 20px, `currentColor` |

## Motion

- Hover/press only on links, buttons, linked cards and photos. Button: 150ms in, 120ms out, press scale 0.985. Card lift: 180ms in. Easing `cubic-bezier(.2,.8,.2,1)`.
- One entrance on the landing hero on load. Nothing animates on scroll. No carousels, auto-sliders, bounce or parallax.
- `prefers-reduced-motion`: all motion off.

## Extra tokens added during build

- `--ink-text: rgba(28,26,23,.86)` — body text inside cards (bios, review comments), per the skill's card rule.
- `--line-strong: rgba(28,26,23,.28)` — input borders, chip outlines, secondary button border.
- `--status-*` / `--status-*-bg` — the status table above as tokens.
- Tablet (≤1023px) gutter is 48px.

## Browser check

Screenshots with the skill's `scripts/shoot.mjs` at 1440, 820 and 390 widths (dev server on `http://localhost:5173`, not 127.0.0.1). Check: no sideways scroll, nothing under 13px, one primary button per view.

## CSS tokens (core set, see `client/src/index.css` for all)

```css
:root {
  --ink: #1C1A17;
  --ink-muted: #6B655C;
  --line: rgba(28, 26, 23, 0.14);
  --g-main: #FAF8F4;
  --g-alt: #F2EFE8;
  --g-surface: #FFFFFF;
  --g-dark: #1C1A17;
  --accent: #1F6F54;
  --accent-hover: #185A44;
  --accent-soft: #E3EFE9;
  --on-accent: #FFFFFF;
  --star: #B7791F;

  --font-display: "Instrument Serif", Georgia, serif;
  --font-ui: "Instrument Sans", system-ui, sans-serif;

  --s-1: 4px; --s-2: 8px; --s-3: 12px; --s-4: 16px; --s-5: 24px;
  --s-6: 32px; --s-7: 48px; --s-8: 64px; --s-9: 96px; --s-10: 128px;

  --r-sm: 10px; --r-md: 16px; --r-lg: 24px;
  --nav-h: 72px; --gut: 80px; --wrap: 1280px;

  --ease: cubic-bezier(.2, .8, .2, 1);
  --m-in: 150ms; --m-out: 120ms; --m-press: 90ms;
}
@media (max-width: 640px) {
  :root { --nav-h: 56px; --gut: 24px; }
}
```

## Exceptions

- **Swipe deck (Phase 4):** cards may be dragged and fly out (220 ms), the next one fades in, the match screen fades in. framer-motion, with `MotionConfig reducedMotion="user"`. Nothing else uses it.
- **Phone navigation:** up to 760px the links are a bottom icon bar (60px, icons + 13px labels).
- Avatar size 160px on swipe cards.
