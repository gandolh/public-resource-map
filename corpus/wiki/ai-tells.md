---
summary: What an unslop pass would change in CivicMap's UI text (Romanian and English) and look, researched 2026-12-01 (brief 12, nothing changed). Words - 52 findings, 33 Change, 5 Owner, 14 Keep; mostly em dashes, colon connectors and one "Log in"/"Sign in" split, no AI vocabulary, exclamation marks or emoji. Look - detector 0 hits on 98 files, 14 judged findings, 2 Change, 12 Keep. The Change rows wait in the todo for the owner's go.
updated: 2026-12-01
---

# AI tells in CivicMap's text and look

Research for [brief 12](../briefs/done/12-find-the-ai-tells-in-the-ui-text.md). Nothing outside `corpus/` changed. The 33
Change findings for the words and the 2 for the look are in [the todo](../todos/unslop-the-ui.md), which waits for the
owner's go. Quoted strings are copied from the source as of 2026-12-01.

## Summary

| Part | Measure | Count |
|---|---|---|
| Words | UI strings read (hand count; the 703 dictionary entries in both languages, each ternary branch and template once, plus the titles, error page, blanks, mail text and admin server messages) | about 760 |
| Words | Files read | `ui/app/lib/i18n.tsx` and `ui/app/root.tsx` in full; the 11 route files, the components and the lib files at their text sites (greps, then the code that builds a string); 5 backend files at their message sites |
| Words | Findings (a ro and en pair is one) | 52: 33 Change, 5 Owner, 14 Keep |
| Words | Change and Owner, by pattern | 13 (dashes): 16. 14 (colon connectors): 9. 11 (one thing, two names): 5. 25 and 27 (vague, no cause): 5. 19 (quotes): 2. 24 (hedge): 1 |
| Look | Files given to the detector (all kinds it reads) | 98: 65 `.tsx`, 32 `.ts`, 1 `.css` (12 are tests) |
| Look | Detector hits, by rule | 0 (none in any rule), with and without its config |
| Look | Judged findings | 14: 2 Change, 12 Keep, 0 Owner |

CivicMap has little slop. The words are short and name a cause and a next step, and no string has AI vocabulary, an
exclamation mark, an emoji or title case. What there is is mechanical: em dashes in 6 sentences and 9 page titles,
nine colons used as connectors, and an English dictionary that says "Log in" in four places and "Sign in" everywhere
else. The look follows the board; the two judged drifts are in the admin screens, which the board never drew.

## What was searched

- **Words.** `ui/app/` (the dictionary, `root.tsx`, the route meta, the strings in components and routes) and, for what
  reaches a person, `backend/src/plugins/errors.ts`, `backend/src/features/ingest/` (the admin messages),
  `backend/src/features/reminders/notify-mail.ts` and `backend/src/features/notifications/routes.ts`. Not searched:
  tests, comments, `docs/`, the corpus, seed data, place and event names, and `shared/src/sources.ts` (source names and
  attributions are data). The app has no web manifest and no `index.html`; the page title and description are the route
  `meta` exports.
- **Greps.** `—`, `–`, `…`, `“ ” ‘ ’`, the HTML entities for those, `!` inside strings, emoji ranges, the AI vocabulary
  and the UI phrases the brief lists, Romanian filler and promotional words (`în vederea`, `vă rugăm`, `de excepție`,
  `experiență`, `Felicitări`, `Ups`), two or more capitals in an English label, and mid-sentence colons. Matches:
  em and en dashes (below), `…` in `map.locating` (a real wait, Keep), curly double quotes (Owner call 1). Nothing
  matched for the AI vocabulary, the UI phrases, `!` and emoji. Then every string was read; the names the interface gives
  its things were listed (log in, place and venue, archive).
- **Look.** On 2026-12-01, from the repo root:
  `node <run folder>/impeccable/scripts/detect.mjs --json ui/app` (stderr empty, so not degraded). Result `[]`. Again
  with `--no-config --no-design-system --no-inline-ignores`: `[]`. The repo has no impeccable config; its design record
  is `ui/DESIGN.md`, not at the root, so the first run may not have loaded it, which is why the second run matters. The
  detector reads `.tsx`, `.ts` and `.css` here; there is no PHP or other template. The JSON stayed in the session
  scratchpad. Then the stylesheet and the screens' components were grepped for the tells the detector names
  (side borders, gradients, blur, glows, pulse, bounce, all caps, shadow classes) and read against the product slop test,
  with `design/estate-redesign/` (README, critiques, board notes, direction, the nine twins) as the rulings.
- **Left out.** Rendered checks (contrast at real sizes, overflow, motion) need a running app. The twins are English
  only, so the Romanian text is checked by the patterns, not against a drawing.

## The words, before and after

Change findings (the full tables are in the todo):

| File and line | Today | Proposed | Pattern |
|---|---|---|---|
| `ui/app/lib/i18n.tsx:585` (pair `:194`) | `The place stays on the map — events are sparse and only appear once an organiser publishes them.` (ro: `Locul rămâne pe hartă — evenimentele sunt rare ...`) | `The place stays on the map. Events are sparse ...` | 13 |
| `ui/app/lib/i18n.tsx:760` (pair `:374`) | `Location unavailable — the map works without it.` (ro: `Locația nu e disponibilă — harta merge și fără ea.`) | `Location unavailable. The map works without it.` | 13 |
| `ui/app/routes/place.tsx:61` | `` `${placeName} — CivicMap` `` (and 8 more titles, `map.tsx:33` to `AdminLayout.tsx:12`) | `` `${placeName} · CivicMap` `` | 13 |
| `ui/app/routes/admin/review.tsx:409` | `` ` – ${time(row.endDate)}` `` (reads "19:00 – 21:00") | `` `${t("admin.until", { time })}` ``: `until 21:00` / `până la 21:00` | 13 |
| `ui/app/routes/admin/review.tsx:412` | `{row.venueName ?? "—"}` (also `:268`; `sources.tsx:170` shows `"—"` for a source that never ran) | `t("admin.noVenueName")`: `No venue name` / `Fără numele locului` | 13 |
| `ui/app/lib/i18n.tsx:538` (pair `:144`) | `Circle the area: press and drag.` (ro: `Încercuiește zona: ține apăsat și trage.`) | `Circle the area. Press and drag.` | 14 |
| `ui/app/lib/i18n.tsx:547` (pair `:153`) | `Your drawn area was cleared: it belonged to another city.` | `Your drawn area was cleared because it belonged to another city.` | 14 |
| `ui/app/lib/i18n.tsx:724` (pair `:336`) | `For now the event import is still being built: the events shown are samples ...` | `The event import is still being built. The events shown are samples ...` | 14, 23 |
| `ui/app/lib/i18n.tsx:433` (and `:422`, `:428`, `:442`) | `"auth.submitLogin": "Log in"`, while `auth.loginLead` says `Sign in to your CivicMap account.` | `"Sign in"` | 11 |
| `ui/app/lib/i18n.tsx:457` (pair `:64`) | `The round trip through Ward didn't finish. Try again.` (ro: `Drumul prin Ward nu s-a încheiat. ...`) | `Signing in through Ward didn't finish. Try again.` (ro: `Intrarea prin Ward nu s-a încheiat. ...`) | 27 |
| `ui/app/routes/map.tsx:72` | `` `“${search.trim()}”` `` for the search chip, in Romanian too; the same sentence at `i18n.tsx:121` uses `„{q}”` | `t("search.chip", { q })`: ro `„{q}”`, en `“{q}”` | 19 |
| `ui/app/root.tsx:74` | `A apărut o eroare neașteptată.` (heading `Ceva n-a mers`, `root.tsx:70`) | `Reîncarcă pagina sau întoarce-te la hartă.` (heading `Pagina nu s-a putut afișa`) | 25, 27 |

Why each one:

- **Dashes.** The skill bans them outright. A sentence splits at the dash; a title takes a middle dot; a blank takes a
  word the screen already uses (`Nerulată` is the existing "never run" label). The English `:585` text is drawn on the
  board, but with a figure dash (`‒`), so only the dash moves and the words stay.
- **Colons.** Nine pairs use a colon between two clauses, as in `Circle the area: press and drag.` Labels with a value
  (`Accepted: {accepted}.`) and a colon before a list stay.
- **Log in.** English calls one action "Log in" in four keys and "Sign in" in the other eight places, among them the
  Ward button and the error `Sign in again.` "Sign out" is the pair. Romanian keeps its own forms (Owner call 4).
- **The round trip.** "Round trip through Ward" is the developer's picture of a redirect. The reader signed in.
- **The error page.** `root.tsx:70` to `:75` is the page for any thrown error. "Ceva n-a mers" and "A apărut o eroare
  neașteptată" say nothing; the proposed text says what to do. This page is Romanian only today.

Keep rows (each with its reason):

| File and line | Text | Reason |
|---|---|---|
| `ui/app/lib/i18n.tsx` (nav, filters, lens, states, place facts, `Copy link`, `Tickets`) | `What's on`, `Archive`, `About the data`, `Anytime`, `Clear filters`, `Draw an area`, `Couldn't load this`, `No place passes these filters`, `Nothing scheduled here`, `Everything coming up, at places across the city.` and about 25 more | Word for word in the nine twins; no mechanical tell in them |
| `ui/app/lib/i18n.tsx` (Romanian side) | Romanian counterparts of the drawn strings | The twins are English only; the Romanian text has no tell the patterns name |
| `i18n.tsx:101,121,196,252,339` | `„Intră cu Ward”`, `„{q}”`, `„Oricând”`, `„{title}”`, `„Fără link de bilete”` | Romanian quotation marks, correct typography |
| `ui/app/lib/i18n.tsx` (24 English lines) | `What's on`, `Couldn't load this`, `CivicMap doesn't ask ...` | Straight apostrophes everywhere (0 curly in `ui/app/`); pattern 19 is met for apostrophes |
| `i18n.tsx:255`, `:137`, `:272`, `:230` | `Accepted: {accepted}.`, `When: {lens}`, `Why it is back: {issues}`, `Tomorrow: {title}, at {place}` | A label and its value, not a connector |
| `i18n.tsx:333` (en `:721`) | `... publicatori publici primari: calendare municipale ...` | A colon before a list |
| `i18n.tsx:72` (en `:465`), `authError.unknown` | `Ceva n-a mers. Încearcă din nou.` / `Something went wrong. Try again.` | The fallback for a code the app has no text for (`authApi.ts:59`); it has a next step and no cause exists to name |
| `i18n.tsx:346` (en `:733`) | `Dacă publici evenimente ... le scoatem, fără întrebări.` / `... no questions asked.` | A policy promise, not padding |
| `i18n.tsx:373` and `:759` | `Te caut…`, `Finding you…` | A real wait; the ellipsis shows it |
| `i18n.tsx:216` (en `:606`) | `archive.link`: `Evenimente trecute` / `Past events` | A link that says what it holds; the page is `Arhivă` / `Archive` |
| `i18n.tsx:262-265` | `admin.col.state` and `admin.col.health` are both `Stare` in Romanian | Different tables, so no clash on one screen (see "Found while reading") |
| `i18n.tsx:274`, `:262`, `:269` (en `:663`, `:658`) | `Venue` (`Locație`), `Place` (`Loc`), `New venue` | A venue is the organiser's text; a place is the map record ([glossary](glossary.md)) |
| `i18n.tsx:383-393`, `:395-405`, `:407-414` (en `:769-800`) | `Parcuri`, `Parks`, `Atelier`, `Workshop` and the other category and event-type labels | Single nouns; the board draws the English ones |
| `backend/src/features/reminders/notify-mail.ts:62,77,71` | `... evenimente noi la ${placeName}`, `Mâine: ..., la ...`, `Vezi locul: ${link}` | Plain mail text that names the event, day and place; same words as the bell |

## The look, before and after

The detector had nothing to rule on, so these are the hand-read findings.

| File and line | What is there | Verdict | Rule or test point |
|---|---|---|---|
| `ui/app/routes/admin/sources.tsx:230` | Admin text fields are 36 px with a `border-line` edge; the sign-in and share fields are 40 px with `border-outline` (`ui/app/components/auth/fields.tsx:9`, `PlaceDetail.tsx:157`) | Change: reuse the `fields.tsx` class. The board's contrast table gives field edges `--outline`, not `--line` | One control styled two ways |
| `ui/app/routes/admin/review.tsx:161` | Sticky toolbar `bg-bg/95 ... backdrop-blur-sm` | Change: `bg-bg` | Decoration with no job |
| `ui/app/components/place/PlacePanel.tsx:42` | Column with a 1 px `border-line-strong` and `shadow-e3` (a 32 px blur) | Keep: the critique ruled `gpt-thin-border-wide-shadow` advisory, "kept on purpose because dark needs the edge" | Thin border with a wide shadow |
| `ui/app/components/map/FilterBar.tsx:298`, `:126`; `map.tsx:186` | The band (`shadow-e1`), the lens banner and the zoom group (`shadow-e2`) | Keep: `ui/DESIGN.md` assigns `--sh-1` to the band and `--sh-2` to controls on the map | Shadow by role |
| `ui/app/components/ui/StateBlock.tsx:18` | A 40 px tinted disc with an icon above the title | Keep: DESIGN.md calls it "one shape for empty, zero-results and error", and the direction sheet draws those states | Icon tile over heading |
| `ui/app/components/ui/Segmented.tsx:49` | `uppercase` on the two-letter language switch | Keep: two letters, the twin draws `EN`; not body text | All-caps text |
| `ui/app/components/ui/Dialog.tsx:11`, `routes/admin/AdminLayout.tsx:83`, `routes/map.tsx:316` | `border-l` or `border-r` on a drawer, a sidebar and the map's left edge | Keep: panel edges, not a card's coloured stripe; the map edge is drawn | Side border |
| `ui/app/app.css:324` | `linear-gradient` in a mask on the chip scroller | Keep: a fade at the clipped edge, not a gradient fill or text | Gradient |
| `ui/app/routes/whats-on.tsx:63`, `Skeleton.tsx:4`, `place.tsx:115` | A raised skeleton card, `animate-pulse` | Keep: mirrors the drawn card; DESIGN.md says "Skeleton pulses" | Pulsing, motion |
| `routes/admin/sources.tsx:78,93`, `review.tsx:134,150` | Table containers with a 1 px border, no shadow | Keep: standard table frames, no nesting | Cards in cards |
| `routes/admin/review.tsx:499` | Bordered candidate rows in the review drawer | Keep: rows in a dialog, not a card in a card | Cards in cards |
| `routes/*.tsx`, `components/` (`Loader2`, `animate-spin`) | A spinner on pending buttons and loads | Keep: a standard affordance | Gratuitous motion |
| `ui/app/lib/categories.tsx` | Category glyphs are lucide icons, in the category hue, with a label | Keep: drawn; "always an icon plus a label" (board notes) | Emoji used as icons |

Searched and not found: gradient text, a purple-to-blue palette (the accent is one blue, `#2a5bef` in the twins),
glows or halos, eyebrow chips, numbered section labels, bounce or spring (`app.css:89` says none), emoji used as icons,
all-caps body text, and cards nested in cards.

## Owner calls

1. **Curly double quotes in English.** Five dictionary lines (`i18n.tsx:495,515,587,641,727`) and `map.tsx:72` use
   `“ ”`. The board drew one of them (`No place matches “Cișmigiuu”`), and `e2e/filters.spec.ts:6,9` assert them.
   Apostrophes are straight everywhere, so this is only about double quotes.
   - Keep curly: drawn and tested, and the Romanian `„…”` is typographic too.
   - Go straight (the skill's pattern 19): six strings and two test lines move.
   - Recommendation: keep curly. The board chose it, as it did in the other estate apps.
2. **"The map is useful either way."** `i18n.tsx:746` and its Romanian `Harta rămâne utilă oricum.` (`:360`) are drawn
   word for word. It reassures where a fact would do (pattern 27).
   - Keep: approved wording, and it points at the one useful thing on an empty What's on.
   - Reword to a fact: `Places stay on the map either way.`
   - Recommendation: keep.
3. **Server messages in English on the admin screens.** The admin pages show the API's message as it comes
   (`sources.tsx:199,262,315`, `review.tsx:332`), and `adminApi.ts:22` falls back to `Request failed (N)`. They are
   English even in the Romanian UI. `backend/src/plugins/errors.ts:62` sends `Something went wrong on the server.`,
   which names no cause.
   - Keep: admin-only screens, and the text carries the real cause (`No such place in ...`).
   - Map each error code to a dictionary key, and reword the vague one.
   - Recommendation: keep. Only the owner reads these.
4. **Romanian for "sign in".** The Romanian uses `Autentificare` (`:29,35`), `Intră` (`:40,49,76`), `Conectează-te`
   (`:208,223`) and `Autentifică-te` (`:237`) for the one action; the English says "Sign in" in all four places.
   - Unify on `Intră` (the verb the buttons use): `:208`, `:223` and `:237` change, `Conectat ca` stays.
   - Leave the Romanian as it is.
   - Recommendation: unify. It is three strings, and the English already does.
5. **iaBilet "may exist".** `i18n.tsx:343` (en `:730`) says an iaBilet integration "may exist in development builds".
   The registry lists iaBilet as `forbidden` (`shared/src/sources.ts:161`), and the adapter code is in tests only.
   - Keep, once someone confirms the dev adapter exists.
   - State it: `... exists in development builds only.`
   - Recommendation: confirm, then state it.
   - Answered 2026-12-11 (brief 15): no adapter exists, in development or anywhere else, so the page now says iaBilet
     is not used and why.

## Found while reading

Outside the counts (no pattern, or no verdict):

- **Romanian only.** The page titles and descriptions (`map.tsx:33-37`, `whats-on.tsx:17-18`, `archive.tsx:19-20`,
  `about-data.tsx:9-13`), the error page (`root.tsx:70-88`) and every reminder and new-event email
  (`notify-mail.ts`) have no English. An English reader sees a Romanian tab title and gets a Romanian email.
- **Same Romanian word for two headings.** `admin.col.state` and `admin.col.health` are both `Stare` (`i18n.tsx:263,265`);
  English has `State` and `Health`.
- **Language label.** `lang.toggle` reads `Change language` in Romanian and `Schimbă limba` in English
  (`i18n.tsx:381,767`): deliberate, so a reader of the wrong language finds the switch.
- **Comments left in code.** `root.tsx:8`, `place.tsx:20` and a few lib files still hold comments with dashes; the
  house rule is no comments. Not UI text, so not counted.

## What the pass would do

- **Files.** `ui/app/lib/i18n.tsx`, `ui/app/root.tsx`, the nine route files that carry a title (`map.tsx`, `whats-on.tsx`,
  `archive.tsx`, `about-data.tsx`, `login.tsx`, `register.tsx`, `settings.tsx`, `place.tsx`, `admin/AdminLayout.tsx`),
  `admin/sources.tsx` and `admin/review.tsx`. Owner call 4 adds nothing; call 3 would add `backend/src/plugins/errors.ts`.
- **Tests that move.** `e2e/place.spec.ts:32,35,38,40` (the titles), `e2e/map.spec.ts:20` (the cluster title),
  `e2e/draw-to-filter.spec.ts:23,84`, and the "Log in" assertions in `e2e/favorites.spec.ts:9`,
  `e2e/archive.spec.ts:16`, `e2e/admin.spec.ts:6` and `e2e/sign-in.spec.ts:4,7,16,17,22,32`. A grep of `ui/` and
  `backend/` unit tests for each other changed string found none. `docs/` was not searched.
- **Deploy.** UI only: `node cli.ts public-resource-map deploy` from vps-deploy (`all` or `server` only if call 3 is taken).
- **Size.** Sonnet, two commits (the words with their e2e lines, then the two look fixes). `npm run check` once at the
  end; `npm run test:e2e` needs a browser, so the owner runs it.
