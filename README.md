# Project APEX — Institutional Trading Knowledge Portal

A searchable, interactive educational platform built from *Project_APEX_Institutional_Trading_Library.docx*: 13 books, 4 learning tiers, 27 verified video companions, per-book study workbooks, and a personal trading journal — reorganized into a real web app instead of a static document.

**Live structure:** static site, zero build step, hash-based routing. Open `index.html` directly or serve the folder — nothing needs compiling.

## Quick start

```bash
# from this folder
python3 -m http.server 8080
# or
npx serve .
```
Then open `http://localhost:8080`.

## Project structure

```
apex-portal/
├── index.html          # single HTML shell — all pages render into #app
├── css/
│   └── style.css       # design system: tokens, layout, components, dark+light themes
├── js/
│   ├── data.js          # AUTO-GENERATED content (books, topics, roadmap, schedule) — don't hand-edit
│   ├── icons.js         # inline SVG icon set
│   ├── storage.js       # localStorage wrapper (theme, bookmarks, notes, progress, journal)
│   └── app.js           # router + page renderers + all UI interactions
├── tools/
│   ├── extract_from_docx.py   # regenerate books_parsed.json from the source .docx
│   ├── build_data.py          # add topic/tier tags + regenerate js/data.js
│   └── books_parsed.json      # intermediate structured extract (checked in for traceability)
├── assets/
│   └── og-cover.png     # social-share preview image
├── robots.txt
├── sitemap.xml
└── docs/
    ├── DEPLOYMENT.md
    └── MAINTENANCE.md
```

## How content flows (the "don't hand-edit data.js" rule)

```
Project_APEX_....docx
        │  tools/extract_from_docx.py   (parses Heading1/2/3 + hyperlinks)
        ▼
tools/books_parsed.json
        │  tools/build_data.py          (adds topic tags, tier labels, roadmap/schedule/bibliography)
        ▼
js/data.js                               (loaded by index.html, read by app.js)
```

If the source document changes, regenerate rather than hand-editing `data.js`:
```bash
cd tools
python3 extract_from_docx.py /path/to/Project_APEX_Institutional_Trading_Library.docx
python3 build_data.py
```

## Information architecture

| Route | Page |
|---|---|
| `#/` | Home — hero, tier overview, featured books, topic grid |
| `#/roadmap` | 4-tier curriculum, recommended reading/video order, 6-month schedule |
| `#/topics` | Index of all 13 topic hubs |
| `#/topic/:slug` | One hub per topic (Price Action, ICT Concepts, Wyckoff, Risk Management, …) — aggregates key concepts, linked books, and video companions |
| `#/books` | Full library, filterable by tier |
| `#/book/:id` | Full book page: overview, study workbook (with progress tracking), videos, personal notes |
| `#/videos` | Video library, filterable by channel/topic, lazy-loaded embeds |
| `#/journal` | Personal trading journal (add/delete entries) + every book's journal assignment in one place |
| `#/resources` | Sourcing disclosure, reading order, bibliography |
| `#/about` | Platform background, scope, and the "not financial advice" note |

## Features implemented against the transformation directive

- **Reading/watching/searching/reviewing/practicing:** all present — see routes above.
- **Search:** `⌘K` / `Ctrl+K` or `/` opens a command-palette style search over books, topics, and videos (title/author/concepts).
- **Themes:** dark (default) + light, toggle in the header, preference saved locally, respects `prefers-color-scheme` on first visit.
- **Progress tracking:** per-book workbook-objective checklist with a progress bar; a global "mark book complete" toggle; bookmarks; free-text notes per book — all stored in `localStorage`, nothing leaves the browser.
- **Trading journal:** structured entry form (book, setup tag, notes) plus every book's journal assignment surfaced in one page.
- **Video embeds:** lazy-loaded (`youtube-nocookie.com` iframe only created on click) — keeps initial page weight low.
- **Accessibility:** skip link, semantic landmarks, visible focus states, `aria-live` route announcer, `aria-current` nav state, keyboard-operable search modal (`Esc` to close), `prefers-reduced-motion` respected.
- **Performance:** no framework, no build step, system fonts fallback while web fonts load, images/video lazy by default.
- **SEO fundamentals:** semantic headings, meta description, Open Graph + Twitter Card tags, `robots.txt`, `sitemap.xml`. **Known limitation:** because routing is hash-based (`#/book/...`), most crawlers will only index the single root URL — see `docs/MAINTENANCE.md → "SEO ceiling"` for the fix if this matters for your use case.

## Content integrity

No educational content from the source `.docx` was omitted or rewritten — it was reorganized by topic and by book. Every video URL and sourcing note is carried through verbatim from the document's own hyperlinks (see `tools/extract_from_docx.py`, which reads Word hyperlink relationships directly rather than guessing at URLs).
