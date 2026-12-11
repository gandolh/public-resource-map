---
title: Unslop CivicMap's UI text and look
created: 2026-12-01
status: promoted
---

Promoted 2026-12-11 to [brief 13](../briefs/todo/13-unslop-civicmaps-ui-text-and-look.md).

The findings and the reasons are in [the wiki page](../wiki/ai-tells.md). This todo waits for the owner's go on it and
on its five owner calls. No brief is filed yet. A pair row changes the Romanian and the English string together, and
`file:line` is the line the quoted text sits on. Rows marked "ro" or "en" change only that language. Keys below that
read "new key" are added to both dictionaries in `ui/app/lib/i18n.tsx`.

## The words (33 Change findings)

### Dashes in sentences (pattern 13)

| File and line | Today | Proposed | Pattern |
|---|---|---|---|
| `ui/app/lib/i18n.tsx:194` (ro), `:585` (en) | `Locul rămâne pe hartă — evenimentele sunt rare și apar doar când le publică organizatorul.` / `The place stays on the map — events are sparse and only appear once an organiser publishes them.` | `Locul rămâne pe hartă. Evenimentele sunt rare și apar doar când le publică organizatorul.` / `The place stays on the map. Events are sparse and only appear once an organiser publishes them.` | 13 |
| `ui/app/lib/i18n.tsx:374` (ro), `:760` (en) | `Locația nu e disponibilă — harta merge și fără ea.` / `Location unavailable — the map works without it.` | `Locația nu e disponibilă. Harta merge și fără ea.` / `Location unavailable. The map works without it.` | 13 |
| `ui/app/lib/i18n.tsx:375` (ro), `:761` (en) | `{n} locuri — apropie ca să le vezi` / `{n} places — zoom in to separate them` | `{n} locuri. Apropie ca să le vezi` / `{n} places. Zoom in to separate them` | 13 |

The first row's English text is drawn on the board (with a figure dash); only the dash changes, the words stay.

### Page titles (pattern 13)

The separator becomes a middle dot, the form the other estate apps use in a title. These titles are Romanian in both
languages (see the wiki page, "Found while reading").

| File and line | Today | Proposed | Pattern |
|---|---|---|---|
| `ui/app/routes/map.tsx:33` | `"CivicMap — locurile publice din orașul tău"` | `"CivicMap · locurile publice din orașul tău"` | 13 |
| `ui/app/routes/whats-on.tsx:17` | `"Ce se întâmplă — CivicMap"` | `"Ce se întâmplă · CivicMap"` | 13 |
| `ui/app/routes/archive.tsx:19` | `"Arhivă — CivicMap"` | `"Arhivă · CivicMap"` | 13 |
| `ui/app/routes/about-data.tsx:9` | `"Despre date — CivicMap"` | `"Despre date · CivicMap"` | 13 |
| `ui/app/routes/login.tsx:9` | `"Autentificare — CivicMap"` | `"Autentificare · CivicMap"` | 13 |
| `ui/app/routes/register.tsx:9` | `"Cont nou — CivicMap"` | `"Cont nou · CivicMap"` | 13 |
| `ui/app/routes/settings.tsx:20` | `"Setări cont — CivicMap"` | `"Setări cont · CivicMap"` | 13 |
| `ui/app/routes/admin/AdminLayout.tsx:12` | `"Admin — CivicMap"` | `"Admin · CivicMap"` | 13 |
| `ui/app/routes/place.tsx:61` | `` `${placeName} — CivicMap` `` | `` `${placeName} · CivicMap` `` | 13 |

### Blanks and a range in the admin screens (pattern 13)

| File and line | Today | Proposed | Pattern |
|---|---|---|---|
| `ui/app/routes/admin/sources.tsx:170` | `... : "—"` (a source that never ran shows a bare dash under "Ultima rulare") | `t("admin.health.never")` (Nerulată / Never run, an existing key) | 13 |
| `ui/app/routes/admin/review.tsx:268` | `(row.venueName ?? "—")` | `(row.venueName ?? t("admin.noVenueName"))`; new key: `Fără numele locului` / `No venue name` | 13 |
| `ui/app/routes/admin/review.tsx:412` | `<dd>{row.venueName ?? "—"}</dd>` | `<dd>{row.venueName ?? t("admin.noVenueName")}</dd>` | 13 |
| `ui/app/routes/admin/review.tsx:409` | `` {row.endDate && ` – ${time(row.endDate)}`} `` (reads "19:00 – 21:00") | `` {row.endDate && ` ${t("admin.until", { time: time(row.endDate) })}`} ``; new key: `până la {time}` / `until {time}` | 13 |

### Colons used as connectors (pattern 14)

Each pair splits at the colon into two sentences. No fact changes.

| File and line | Today | Proposed | Pattern |
|---|---|---|---|
| `i18n.tsx:46` (ro), `:439` (en) | `Un nume și o parolă. Fără e-mail: CivicMap nu îți cere adresa.` / `A username and a password. No email: CivicMap doesn't ask for your address.` | `Un nume și o parolă. Fără e-mail. CivicMap nu îți cere adresa.` / `A username and a password. No email. CivicMap doesn't ask for your address.` | 14 |
| `i18n.tsx:90` (ro), `:484` (en) | `Contul tău nu are încă parolă CivicMap: intri doar cu Ward. Pune una ...` / `Your account has no CivicMap password yet: you sign in only with Ward. Set one ...` | `Contul tău nu are încă parolă CivicMap, deci intri doar cu Ward. Pune una ...` / `Your account has no CivicMap password yet, so you sign in only with Ward. Set one ...` | 14 |
| `i18n.tsx:101` (ro), `:495` (en) | `Contul tău Ward e legat: poți intra și cu „Intră cu Ward”.` / `Your Ward account is linked: you can also use “Sign in with Ward”.` | `Contul tău Ward e legat. Poți intra și cu „Intră cu Ward”.` / `Your Ward account is linked. You can also use “Sign in with Ward”.` | 14 |
| `i18n.tsx:111` (ro), `:505` (en) | `... nu primești e-mailuri: notificările apar doar la clopoțel. CivicMap ...` / `... so you get no emails: notifications show only in the bell. CivicMap ...` | `... nu primești e-mailuri. Notificările apar doar la clopoțel. CivicMap ...` / `... so you get no emails. Notifications show only in the bell. CivicMap ...` | 14 |
| `i18n.tsx:144` (ro), `:538` (en) | `Încercuiește zona: ține apăsat și trage.` / `Circle the area: press and drag.` | `Încercuiește zona. Ține apăsat și trage.` / `Circle the area. Press and drag.` | 14 |
| `i18n.tsx:153` (ro), `:547` (en) | `Zona desenată a fost ștearsă: era în alt oraș.` / `Your drawn area was cleared: it belonged to another city.` | `Zona desenată a fost ștearsă, pentru că era în alt oraș.` / `Your drawn area was cleared because it belonged to another city.` | 14 |
| `i18n.tsx:185` (ro), `:575` (en) | `Browserul a blocat clipboardul. Linkul e selectat: copiază-l de aici.` / `Your browser blocked the clipboard. The link is selected: copy it from here.` | `... Linkul e selectat. Copiază-l de aici.` / `... The link is selected. Copy it from here.` | 14 |
| `i18n.tsx:212` (ro), `:602` (en) | `Salvează evenimente sau urmărește locuri: după ce trec, apar aici.` / `Save events or follow places: once they are over, they show up here.` | `Salvează evenimente sau urmărește locuri. După ce trec, apar aici.` / `Save events or follow places. Once they are over, they show up here.` | 14 |
| `i18n.tsx:336` (ro), `:724` (en) | `Deocamdată, importul de evenimente e încă în lucru: evenimentele afișate ...` / `For now the event import is still being built: the events shown ...` | `Importul de evenimente e încă în lucru. Evenimentele afișate ...` / `The event import is still being built. The events shown ...` (also drops "Deocamdată" / "For now", which "încă" / "still" repeats) | 14, 23 |

### One action, four English names (pattern 11)

The English dictionary says "Log in" on four strings and "Sign in" on every other string for the same action (`Sign in to
your CivicMap account.`, `Sign in with Ward`, `Sign in again.`). Ward's own button says "Sign in", and the pair is "Sign
out". Romanian is unchanged (`Autentificare`, `Intră`).

| File and line | Today | Proposed | Pattern |
|---|---|---|---|
| `ui/app/lib/i18n.tsx:422` (en) | `"nav.login": "Log in"` | `"Sign in"` | 11 |
| `ui/app/lib/i18n.tsx:428` (en) | `"auth.loginTitle": "Log in"` | `"Sign in"` | 11 |
| `ui/app/lib/i18n.tsx:433` (en) | `"auth.submitLogin": "Log in"` | `"Sign in"` | 11 |
| `ui/app/lib/i18n.tsx:442` (en) | `"auth.loginLink": "Log in"` | `"Sign in"` | 11 |

### Vague wording (patterns 25, 27) and quotes (19)

| File and line | Today | Proposed | Pattern |
|---|---|---|---|
| `ui/app/lib/i18n.tsx:64` (ro), `:457` (en) | `Drumul prin Ward nu s-a încheiat. Încearcă din nou.` / `The round trip through Ward didn't finish. Try again.` | `Intrarea prin Ward nu s-a încheiat. Încearcă din nou.` / `Signing in through Ward didn't finish. Try again.` | 27 |
| `ui/app/routes/map.tsx:72` | `` `“${search.trim()}”` `` (the search chip shows English-style quotes in Romanian too) | `t("search.chip", { q: search.trim() })`; new key: ro `„{q}”`, en `“{q}”` | 19 |
| `ui/app/root.tsx:70` | `"Ceva n-a mers"` (the error page's heading, any error but a 404) | `"Pagina nu s-a putut afișa"` | 25 |
| `ui/app/root.tsx:74`, `:75` | `"A apărut o eroare neașteptată."` (twice) | `"Reîncarcă pagina sau întoarce-te la hartă."` | 25, 27 |

## The look (2 Change findings)

| File and line | Today | Proposed | Rule |
|---|---|---|---|
| `ui/app/routes/admin/sources.tsx:230` | `const input = "h-9 w-full rounded-lg border border-line bg-surface px-3 text-control";` (36 px high, edge in `--line`) | Use the field class of the sign-in forms, `ui/app/components/auth/fields.tsx:9` (`h-10`, `border-outline`, focus outline): one text field, one style; `--line` is a row rule, not a field edge | Slop test: one control styled two ways |
| `ui/app/routes/admin/review.tsx:161` | `bg-bg/95 ... backdrop-blur-sm` on the sticky toolbar | `bg-bg`; at 95% opacity the blur shows nothing, and a blur on a plain bar is the frosted-glass reflex | Slop test: decoration with no job |
