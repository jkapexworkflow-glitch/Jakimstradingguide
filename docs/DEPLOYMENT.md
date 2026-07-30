# Deployment — Cloudflare Pages

This site is 100% static (no Pages Functions, no build step), so it deploys the same way your other Cloudflare Pages projects do — via Wrangler CLI, which avoids the drag-and-drop tool's known issue of silently skipping non-standard folders.

## First deploy

```bash
cd apex-portal
wrangler pages deploy . --project-name=apex-trading-library
```

Wrangler will create the project on first run if it doesn't exist, and give you a `*.pages.dev` URL immediately.

## Subsequent deploys

Same command — Wrangler diffs and uploads only changed files:
```bash
wrangler pages deploy . --project-name=apex-trading-library
```

## Git integration (recommended for this project)

Because content updates go through `tools/extract_from_docx.py` → `tools/build_data.py` → `js/data.js`, it's worth connecting this repo to Cloudflare Pages' Git integration once it's in a repo:

1. Push this folder to a GitHub repo.
2. In the Cloudflare dashboard → Pages → **Create a project** → **Connect to Git**.
3. Build settings: **Framework preset: None**, **Build command: (leave blank)**, **Build output directory: `/`**.
4. Every push to `main` auto-deploys — no manual `wrangler pages deploy` needed going forward.

## Custom domain

Once deployed, add a custom domain (e.g. a subdomain of an existing domain you control) under **Pages project → Custom domains**. No DNS changes are needed beyond the CNAME Cloudflare provides if the domain's nameservers are already on Cloudflare.

## Pre-deploy checklist

- [ ] Run `python3 tools/build_data.py` if the source `.docx` changed, and confirm `js/data.js` timestamp is current.
- [ ] Spot-check a handful of YouTube links in `#/videos` still resolve (channels rename/remove content over time — the platform can't detect this automatically; see `MAINTENANCE.md`).
- [ ] Update `<meta property="og:url">` and the canonical `<link>` in `index.html`, and the `BASE` constant in `tools/sitemap` generation (inside `build_data.py`'s companion script, if you add one) to match your real deployed domain — both currently point at a placeholder `apex-trading-library.pages.dev`.
- [ ] Confirm `robots.txt`'s `Sitemap:` line matches the real domain too.
