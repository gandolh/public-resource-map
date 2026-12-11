# Brief 13: Unslop CivicMap's UI text and look

**Depends on:** [brief 12](../done/12-find-the-ai-tells-in-the-ui-text.md), which wrote the findings.

**Builder:** Sonnet. Every change is spelled out in the todo; the work is exact edits in both languages and the tests that quote them.

**Before you start:** run `brief-board guide` (the repo's `CLAUDE.md` says so).

## Context

Brief 12 found 33 word changes and 2 look changes in CivicMap's UI ([the page](../../wiki/ai-tells.md),
[the todo](../../todos/unslop-the-ui.md)). This brief applies them all. The words: dashes in sentences, nine page titles,
blanks and a range in the admin screens, colons used as connectors, one action with four English names, vague wording and
the search chip's quotes. Most rows change the Romanian and English string together in `ui/app/lib/i18n.tsx`. The look:
one admin text field styled differently from the sign-in fields, and a blur on a bar that is 95% opaque.

## Decisions

All settled, none open.

- **Owner, 2026-12-09:** "Go with recommended for all of them." The page's recommendation on each of its five owner calls:
  1. Curly double quotes in English: keep. 2. "The map is useful either way": keep. 3. Admin server messages: keep.
  4. Romanian "sign in": unify on `Intră`, so `archive.mineSignIn`, `fav.signInBody` and `admin.signInTitle` change;
  `Conectat ca` stays. 5. iaBilet "may exist": confirm, then state it. The source shows no adapter for iaBilet outside
  tests, so it cannot be confirmed; the string stays and the owner confirms (see Owner steps).
- **The controller's call:** the two look rows stay Change (neither is drawn on the approved board). Each quoted text is
  re-checked against today's source before it is edited; a row already changed is noted and skipped.
- Romanian strings take the patterns, not English word lists; `„…”` quotes are right. Both dictionaries keep the same
  keys. The three new keys are `admin.noVenueName`, `admin.until` and `search.chip`.
- Tests move with their strings: the e2e lines the page lists (titles, "Log in", the cluster title).

## Steps

1. The words in `ui/app/lib/i18n.tsx`, `ui/app/root.tsx`, the nine title files, `admin/sources.tsx` and `admin/review.tsx`,
   as the todo's tables say, plus the three Romanian "sign in" strings. Move the e2e lines that quote them.
2. The look: the admin field takes the sign-in forms' field class; the review toolbar drops its blur and its 95% opacity.
   One commit for both: "Unslop CivicMap's UI text and look" (review.tsx and sources.tsx carry both kinds of change).

## Files you OWN

`ui/app/lib/i18n.tsx`, `ui/app/root.tsx`, `ui/app/routes/*.tsx` that carry a title, `ui/app/routes/admin/`, `e2e/`
lines that quote a changed string, and this brief's corpus entries.

## Acceptance

- [ ] Every row of the todo is applied or noted as already changed; both dictionaries have the same keys.
- [ ] Tests that quote a changed string are updated; the unit tests and `npm run check` pass.
- [ ] One before and after shot of each changed screen at 1280x800 light and 390x844 dark, looked at.
- [ ] `bash corpus/lint.sh` passes.

## Owner steps

- `node cli.ts public-resource-map deploy` from vps-deploy (UI only).
- Run `npm run test:e2e` (needs a browser).
- Confirm whether the iaBilet development adapter exists; if not, reword `about.iabilet`.

## Outcome

Done 2026-12-11, commit `ee82ab5`. All 33 word rows and both look rows applied; three new keys (`admin.noVenueName`,
`admin.until`, `search.chip`) in both dictionaries. Owner calls took the page's recommendations: calls 1 to 3 kept;
call 4 changed `archive.mineSignIn`, `fav.signInBody` and `admin.signInTitle` to `Intră`. Call 5 not applied: no
iaBilet adapter was found outside tests, so the owner confirms. The e2e lines for the titles, "Sign in", the cluster
title and the draw-area messages moved. `npm run check` passed. Before and after shots of the admin screens (light
1280, dark 390) look identical: the seeded data has no sources and no review rows, so the field and the toolbar don't
show. `npm run test:e2e` was not run. Awaits a deploy (`deploy`).
