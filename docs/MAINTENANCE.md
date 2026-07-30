# Maintenance Guide — Project APEX Portal

## Regenerating content after the source document changes

```bash
cd tools
python3 extract_from_docx.py /path/to/updated.docx   # -> books_parsed.json
python3 build_data.py                                 # -> ../js/data.js
python3 generate_sitemap.py                           # -> ../sitemap.xml
```

If you add a **14th book**, also add its topic tags in `tools/build_data.py`'s `TOPIC_MAP` (keyed by the book's `num`) before running `build_data.py` — otherwise it will render with an empty topics list and won't appear on any topic hub.

If you add a **new topic**, add it to the `TOPICS` array in `build_data.py` (slug, name, icon key, one-sentence intro) and add the matching icon path to `js/icons.js`'s `ICONS` object.

## Known limitations (stated plainly, not papered over)

### SEO ceiling — hash routing
Routes are `#/book/...`-style (client-side hash routing), which keeps this a zero-build static site but means most search crawlers will only index the root URL, not individual book/topic pages. `sitemap.xml` lists every route anyway (costs nothing, documents the site), but it won't meaningfully improve individual-page search ranking as-is.

**Fix, if organic search traffic matters:** switch to path-based routing (`/book/...` instead of `#/book/...`) and add a Cloudflare Pages `_redirects` file (`/* /index.html 200`) so all paths fall through to the SPA shell, then either (a) accept that crawlers still only see the shell's initial content, or (b) add a prerendering step (e.g. a small Node script using `puppeteer` to snapshot each route to static HTML at build time, or migrate the content layer into a static-site generator like Astro/11ty that already does this). Given the content is already fully data-driven in `js/data.js`, an Astro migration would mostly mean re-templating `app.js`'s render functions as `.astro` components — the data layer doesn't change.

### Browser support
`css/style.css` uses `color-mix()` (for translucent overlays) — supported in current Chrome, Firefox, Safari, Edge (all 2023+). No fallback is provided for older browsers; if you need to support older corporate/locked-down browsers, replace `color-mix(...)` calls with precomputed hex/rgba equivalents.

### YouTube link rot
All 27 video URLs were verified via live search at the time the source document was written. YouTube content gets renamed, unlisted, or removed. There's no automated link-checker in this build — spot-check periodically (a simple script using `requests.head()` against each `watch?v=` URL and checking for a 200 could be added to `tools/` if this becomes a recurring chore).

### No cross-device sync
Bookmarks, notes, workbook checkboxes, and journal entries are stored in `localStorage` only. Clearing browser data or switching devices loses this data. See below for the migration path if this becomes a real need.

## Adding a backend (when it's actually needed)

The directive's own instructions say: only add a backend if needed, and design so it can be added later without restructuring. This build follows that — here's the exact path, using **Supabase**, matching every other project in the Jakim Digital Solutions stack:

1. **Auth:** Supabase Auth (email or magic link) — gate nothing initially; let anonymous use continue to work via localStorage, and offer "sign in to sync across devices" as an opt-in upgrade.
2. **Schema** (4 tables, mirroring the localStorage keys 1:1):
   ```sql
   create table bookmarks (user_id uuid references auth.users, book_id text, created_at timestamptz default now(), primary key (user_id, book_id));
   create table notes (user_id uuid references auth.users, book_id text, content text, updated_at timestamptz default now(), primary key (user_id, book_id));
   create table checklist (user_id uuid references auth.users, book_id text, obj_index int, checked bool, primary key (user_id, book_id, obj_index));
   create table journal_entries (id uuid default gen_random_uuid() primary key, user_id uuid references auth.users, book_id text, tag text, notes text, created_at timestamptz default now());
   ```
   Enable RLS on all four, policy: `user_id = auth.uid()`.
3. **Client change:** replace the bodies of `Store.*` functions in `js/storage.js` with Supabase client calls (`supabase.from('bookmarks').upsert(...)` etc.), keeping the same function signatures — `app.js` never needs to change, since it only calls `Store.getX()` / `Store.setX()`.
4. **Fallback:** keep localStorage as the anonymous-user path; sync to Supabase only once signed in. This avoids forcing an account just to use bookmarks.

This is a genuinely small change (one file, same public API) precisely because `storage.js` was built as an isolated module from day one.

## Future enhancement ideas (not built, worth considering)

- **Mobile nav drawer:** the header nav currently scrolls horizontally on narrow screens — functional, but a hamburger + slide-in drawer would feel more native on phones.
- **Per-topic progress rings** on the Topics index (aggregate the linked books' workbook completion).
- **Printable/exportable study-schedule PDF** — the 6-month schedule table is a natural candidate; the `pdf` skill in this environment can generate one directly from `APEX_DATA.schedule`.
- **Link-health checker** — a small script (see "YouTube link rot" above) run on a schedule, flagging dead links automatically instead of relying on manual spot-checks.
- **Search relevance ranking** — current search is simple substring matching; a small scoring bump for title-matches over concept-matches would improve result ordering as content grows.
