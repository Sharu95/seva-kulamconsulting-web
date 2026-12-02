# DESIGN.md: Kulam Consulting

The single source of truth for values is `tokens.json`. This file holds the intent: why the values are what they are, and how to use them. Run `npm run tokens` after changing `tokens.json`; it regenerates `styles/tokens.css` (never edit that file by hand).

The foundation (type, space, radius, motion, glass, components) comes from nkokonomi-web. The brand (logo, palette, themes) is Kulam Consulting's own.

## 1. Brand and personality

**Company:** Kulam Consulting, enkeltpersonforetak (ENK) owned by Sarusan Kulam, org.nr. 938 889 805, not VAT-registered. NACE 70.200 Bedriftsrådgivning og annen administrativ rådgivning. Oslo and Bærum.

**Brand inputs**
| Input | Value | Source |
|---|---|---|
| Accent | Theme-dependent: ink navy `#1F3A5F` (Dyp) or terracotta `#A84B2A` (Jordnær). Actions and the **bedriftsrådgivning** area | Brand themes, pending choice |
| Secondary | Champagne `#B08D57` (Dyp) or olive `#6F7A45` (Jordnær). Soft surfaces for the **administrativ rådgivning** area | |
| Highlight | Brass `#C9A24A` (Dyp) or ochre `#D99A3A` (Jordnær). Small spark: step numbers, the hero goal dot, the logo dot | |
| Neutral | Dyp: warm paper lights with cool ink darks. Jordnær: warm stone | |
| Fonts | Manrope (display, UI and body), as nkokonomi-web | |
| Density | Spacious | Landing page, calm reading |
| Materials | Glass for floating chrome only (header, theme switch) | |
| Platforms | Web (static) | |
| Dark mode | Not in v0. Semantic tokens are ready for it | placeholder |

**Adjectives:** clear, trustworthy, personal, grounded, calm.

**Logo:** a K monogram on a rounded tile (accent), white strokes, and a highlight dot above the arm: the goal the advice moves towards. The wordmark is live Manrope text ("Kulam" 800, "CONSULTING" small, wide tracking). The mark lives twice: `#logo-mark` in `assets/icons.svg` (themed through `color.logo.*`) and `assets/logo-mark.svg` (static Dyp colors, favicon). First iteration; to be refined.

**Dials** (same as nkokonomi-web)
| Dial | Position | In practice |
|---|---|---|
| Energy | Low-middle | Default spring `smooth`, bounce 0. One slow ambient drift in the hero; everything else plays once or responds to the user. |
| Softness | Middle-high | Pill buttons, `xl` cards, rounded logo tile. |
| Depth | Low-middle | Hairline + soft shadows. Glass only on floating chrome. |
| Density | Spacious | 17px body, 48px controls, 128px section spacing on desktop. |
| Contrast | Middle | Accent on key actions and chapter numbers. Secondary marks the administrativ rådgivning chapter. Highlight as a small spark, never a surface. |

## 2. Principles
1. **Trust before flair.** Honest claims, visible company facts (ENK, owner, org.nr.). No fake numbers or testimonials.
2. **One action per view.** "Ta kontakt" is the only strong call to action. Phone is the secondary action.
3. **Plain language.** Short sentences, no jargon. Norwegian Bokmål.
4. **Calm motion.** Content arrives softly once and responds to the user. The only loop is the slow breathing of the hero ripple.
5. **Accessible by default.** WCAG 2.2 AA in every theme: contrast, focus, keyboard, reduced motion, 44px hit targets.

## 3. Foundations

### Color and themes
Primitives are named by **role**, not hue: `primitive.accent.1–12`, `secondary`, `highlight`, `neutral`, plus `alpha.*` (shadows, glass) and `brand.spark`. Each theme in `tokens.json → theme` fills these roles. The default theme (`theme.$default`) goes in `:root`; the other themes go under `[data-theme="<name>"]` on `<html>`. Semantic tokens never change between themes, so components never branch on the theme.

Scales are derived in OKLCH by `scripts/derive-palette.mjs` (brand color as step 9). It prints the contrast checks below for every theme. All pass in both themes:

| Pair | Min | Dyp | Jordnær | Use |
|---|---|---|---|---|
| `text.primary` on `bg` | 4.5 | 16.6 | 16.6 | Body, headings |
| `text.secondary` on `bg` | 4.5 | 7.1 | 7.1 | Supporting text |
| `text.secondary` on `surface.sunken` | 4.5 | 6.4 | 6.4 | Sunken sections |
| `text.tertiary` on `bg` | 4.5 | 4.6 | 4.7 | Hints, row numbers. **Not on `surface.sunken`** (about 4.45, fails); use `text.secondary` there |
| white on `accent.default` | 4.5 | 11.5 | 5.7 | Primary button |
| `text.link` on `bg` | 4.5 | 13.1 | 6.1 | Links |
| `accent.text` on `bg` | 4.5 | 14.5 | 7.5 | Eyebrows, chapter 01, statement emphasis |
| `secondary.text` on `bg` | 4.5 | 7.3 | 7.0 | Eyebrow and number, chapter 02 |
| `accent.default` on `bg` | 3 | 11.0 | 5.4 | Chapter numbers (large, decorative) |
| `border.strong` on white | 3 | 3.9 | 4.0 | Control boundaries |
| `focus` on `bg` | 3 | 3.8 | 3.9 | Focus ring |

Rules:
- **Accent = action and bedriftsrådgivning.** Buttons, links, chapter numbers, row icons, the ripple rings, default icon badges.
- **Secondary = administrativ rådgivning.** Chapter 02 number, eyebrow and row icons (`.chapter--secondary`), `.icon-badge--warm`. `secondary.default` is decorative only.
- **Highlight = small spark.** Never body text, never large surfaces.
- **Red means error** (`danger`) and nothing else. Amber (`warning`) is used for TODO notes.
- White is kept for cards so they lift off the page.

### Typography, space, radius
Manrope only; body 17/450; 4px base spacing; radius 4–32 + full (from nkokonomi-web). Editorial additions: `font.displayXl` (96/700, hero headline on desktop), `font.statement` (44/600, pull statement and the phone number), `font.numeral` (72/200, light chapter numbers), `font.index` (13/600, tabular row numbers like 1.1). Logo sizes are component tokens (`logo.*`). `size.rail` (300px) is the chapter rail width.

### Layout (editorial)
The page reads like a short report, not a landing page of tinted bands:
- **Hero:** a kicker line (name · place) over a hairline, an oversized headline, lead + actions, and a five-item table of contents (01–05).
- **Chapters** (`sections/chapter.css`): one paper background, separated by hairlines that draw in on scroll. A rail holds the large light number and the label; on desktop it sticks while the body scrolls.
- **Services as rows**, not cards: numbered (1.1, 2.1), hairline-separated, title beside text.
- **Cards only where they lift:** process steps and principles.
- **Statement:** one sentence on a sunken band, the only colored band on the page.
- **Contact:** the phone number is the headline.

## 4. Materials
| Surface | Token | Use |
|---|---|---|
| Page | `color.bg` | Every chapter |
| Card | `surface.raised` + shadow | Process steps, principles |
| Sunken | `surface.sunken` (neutral 2) | Statement band, footer |
| Header (scrolled), theme switch | `material.glass.regular` | Floating chrome. Fallback fill when `backdrop-filter` is unsupported or `prefers-reduced-transparency`. |

## 5. Motion
Reused from nkokonomi-web: hero fade-up with stagger, letter-blur heading reveals, fade-up groups, floating header morph, active-section nav pill, card lift, button press, cross-document view transitions. Reduced motion: final states, no movement.

Kulam-specific:
- **Ripple** (hero, `components/ripple.css`): "kulam" is a pond. The drop (the logo's spark) falls, then the rings draw outward one by one (`duration.draw`), then breathe very slowly (`duration.ambient`, the only loop). The layers follow the pointer slightly (`js/hero.js`). The statement shows a static ripple.
- **Chapter rules** draw left to right as they scroll into view (CSS scroll-driven; finished line where unsupported).
- **Table of contents:** an accent rule grows over the hairline on hover.
- **Phone link:** the arrow nudges forward on hover.
- **Theme switch** (temporary): the change crossfades with a same-document view transition; instant for reduced motion.

## 6. Components
All in `styles/components/` (one file per component).

| Component | File | Notes |
|---|---|---|
| Logo | `logo.css` | Lockup: `.logo__mark` (`<use href="#logo-mark">`) + live wordmark |
| Button | `button.css` | `--primary`, `--secondary`, `--sm`, `--block` |
| Icon / IconBadge | `icon.css` | Sprite `assets/icons.svg` (Lucide-style, 1.75 stroke). Badges: default (accent), `--warm` (secondary) |
| Card | `card.css` | `--interactive` adds hover lift |
| Ripple | `ripple.css` | Brand motif: `.ripple__ring` (with `--r` index) + `.ripple__drop`. Static unless the hero animates it |
| Facts | `facts.css` | Label/value table with hairlines (about, contact) |
| Reveal | `reveal.css` + `js/reveal.js` | Scroll-enter reveals: `data-reveal="chars"`, `"up"`, `data-reveal-group` |
| SiteHeader | `header.css` + `js/header.js` + `js/nav.js` | Transparent at rest, glass pill when scrolled |
| SiteFooter | `footer.css` | Company facts, contact, links |
| TodoNote | `todo-note.css` | Visible reminder for missing content (`data-todo`). Must be gone before launch |
| ThemeSwitch | `theme-switch.css` + `js/theme.js` | **Temporary.** Segmented glass pill, bottom left, `aria-pressed` buttons |

Sections (`styles/sections/`): hero (with table of contents), chapter (rail + rows), process, statement, about (with the `.facts` table), contact, prose.

## 7. Do / don't
- **Do** use semantic tokens. **Don't** use primitives or hex in components.
- **Do** keep services as rows. **Don't** bring back tinted section bands or card grids for services; that is the nkokonomi-web layout.
- **Do** keep highlight to small marks.
- **Do** show the owner's name, "enkeltpersonforetak" and the org.nr. in the footer. **Don't** add "MVA" until the ENK is VAT-registered.
- **Don't** offer or imply regulated services: accounting (regnskapsføring), auditing (revisjon), investment advice or legal advice. NACE 70.200 is general business and administrative advice.
- **Don't** put real figures, testimonials or client names on the site until they are real and approved.
- **Don't** put the logo on busy backgrounds; the tile needs a calm surface around it.
