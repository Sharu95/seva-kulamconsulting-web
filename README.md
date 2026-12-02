# kulamconsulting-web

Landing site for **Kulam Consulting**, an enkeltpersonforetak (ENK) owned by Sarusan Kulam, org.nr. 938 889 805, Oslo and Bærum. Business and administrative advisory (NACE 70.200). Static HTML and CSS, no build step for the pages, no form. Small progressive scripts: floating header, active-section nav, scroll reveals, hero tilt and a temporary theme switch.

Built from the same foundation as nkokonomi-web (Manrope, motion, glass header, components), with its own brand.

## Run locally
```sh
npm run dev        # scripts/dev_server.py (no caching) → http://localhost:4321
```
All links are relative, so the site works on GitHub Pages under `/seva-kulamconsulting-web/` and on its own domain later.

## Structure
```
index.html            One-page site (editorial): hero + contents, chapters 01–05 (#bedriftsradgivning, #administrativ-radgivning, #slik-jobber-vi, #om, #kontakt), statement
personvern.html       Privacy policy (draft, review before publishing)
robots.txt, sitemap.xml
tokens.json           Design tokens (DTCG): source of truth, including the brand themes
DESIGN.md             Design intent: brand, themes, rules, components
styles/
  main.css            Entry: imports everything in order
  tokens.css          GENERATED from tokens.json (npm run tokens)
  fonts.css, base.css
  components/         One file per component (button, card, header, footer, icon, logo, reveal, ripple, todo-note, theme-switch)
  sections/           Page sections (hero, chapter, process, statement, about, contact, prose)
assets/               logo-mark.svg (favicon), icons.svg (icon sprite + themed #logo-mark), apple-touch-icon, og-image
fonts/                Self-hosted Manrope variable font (OFL-1.1)
js/header.js          Floating header on scroll
js/reveal.js          Scroll-enter reveals (skipped for reduced motion)
js/nav.js             Active-section pill in the desktop nav
js/hero.js            Pointer tilt for the hero illustration
js/theme.js           TEMPORARY theme switch (Dyp / Jordnær)
scripts/
  build-tokens.mjs    tokens.json → styles/tokens.css (default theme in :root, others under [data-theme])
  derive-palette.mjs  Derives the theme color scales and prints contrast checks (run when a brand color changes)
  inline-icons.mjs    assets/icons.svg → inline sprite in each page (npm run icons)
  build-og-image.mjs  scripts/og-image.html → assets/og-image.png (npm run og, needs Chrome)
```

## Brand themes (temporary switch)
Two themes are live for comparison: **Dyp** (Deep & premium, default) and **Jordnær** (Earthy & warm). Use the switch at the bottom left, or open `?theme=earthy` / `?theme=premium`. The choice is saved in `localStorage`.

To settle on one theme:
1. In `tokens.json`, set `theme.$default` to the chosen theme and delete the other.
2. Delete `js/theme.js`, `styles/components/theme-switch.css` (and its import), the `.theme-switch` markup and the inline theme script in each page's `<head>`.
3. Run `npm run tokens`, then `npm run og` if the default theme changed. Re-render `assets/apple-touch-icon.png` and update `assets/logo-mark.svg` colors.

## Icons
Write `<svg class="icon" aria-hidden="true"><use href="#id" /></svg>`, then run `npm run icons`: it inlines exactly the symbols each page uses.

## Design tokens
Edit `tokens.json`, then run `npm run tokens`. CSS variables are named `--ds-` + the token path (`color.text.secondary` → `--ds-color-text-secondary`).

## Before going live
- [ ] Add the e-mail address. Every place is marked with a visible `TODO` note: `grep -rn 'data-todo="email"' *.html`. Also add `"email"` to the JSON-LD in `index.html`.
- [ ] Choose a brand theme and remove the switch (see above).
- [ ] Iterate on and approve the logo (K monogram + live Manrope wordmark). Outline the wordmark once final.
- [ ] Review the service texts and the privacy policy.
- [ ] Own domain: add `CNAME`, then replace `https://sharu95.github.io/seva-kulamconsulting-web/` in `index.html`, `personvern.html`, `robots.txt` and `sitemap.xml`.
- [ ] Update the footer and JSON-LD if the ENK registers for VAT (add "MVA" after the org.nr.).
