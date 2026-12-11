# Brief 15: the about page says iaBilet is not used, and why

**Depends on:** [brief 13](../done/13-unslop-civicmaps-ui-text-and-look.md), which left this string because it could not confirm it.

**Builder:** Sonnet. Two strings, one registry line and its generated file.

**Before you start:** run `brief-board guide` (the repo's `CLAUDE.md` says so).

## Context

[Owner call 5 of the AI-tells page](../../wiki/ai-tells.md) asked whether an iaBilet integration exists in development builds. The data page says (`about.iabilet` in `ui/app/lib/i18n.tsx`):

- Romanian, line 345 to 346: `O integrare de probă cu iaBilet poate exista în versiunile de dezvoltare. Așteaptă permisiunea lor și e oprită în producție.`
- English, line 735 to 736: `A proof-of-concept iaBilet integration may exist in development builds. It awaits their permission and is disabled in production.`

(The AI-tells page cites `:343` and `:730`; the lines moved when brief 13 added keys. Grep `about.iabilet`.) The string renders in the "What we don't do" section of `ui/app/routes/about-data.tsx:99`.

Checked on 2026-12-11, the premise "an adapter may exist" is false:

- `backend/src/features/ingest/adapters.ts:36` registers one adapter, `builtInAdapters = { ical: icalAdapter }`. Nothing in it, or anywhere in `backend/src`, `ui` or `shared` outside tests, reads iaBilet. The only mentions are the registry entry, tests, and the about string.
- `backend/src/features/ingest/adapters.test.ts:73` asserts `adapterFor("iabilet", builtInAdapters)` is `null`. The other test mentions (`admin-ingest.api.test.ts`, `source-registry.api.test.ts`) use a fake restricted adapter or a hand-made source row to test the `forbidden` rule.
- The registry marks iaBilet `reuse: "forbidden"` (`shared/src/sources.ts:161` to `178`). Its reason, in the entry's `terms`: "Art. 28.3 forbids taking, reproducing or publicly communicating any of the site's content, in whole or in part. Permission is a hard blocker before any public use." Its `usedFor` says "Nothing in production; a proof-of-concept integration only", the same stale claim.

So the sentence says something that cannot be confirmed and, by the code, is not true. The controller's call, 2026-12-11 (the owner may overturn): reword both languages to say iaBilet is not used, and why.

## Decisions

All settled, none open.

- **The meaning:** the app does not use iaBilet at all, and the reason is its terms, which forbid reuse of its content until it gives permission. The sentence stays in the "What we don't do" section.
- **New text:**
  - Romanian: `Nu folosim iaBilet. Condițiile lor interzic reutilizarea conținutului, așa că nu preluăm nimic de acolo până nu ne dau permisiunea.`
  - English: `We don't use iaBilet. Its terms forbid reusing its content, so we take nothing from it until it gives permission.`
- **The key stays** `about.iabilet`; both dictionaries keep the same keys. No new key.
- **The registry line.** `usedFor` in the `iabilet` entry becomes `Nothing: no adapter reads it`, so the generated `DATA_SOURCES.md` stops calling it a proof of concept. Nothing else in the entry changes (`reuse`, `terms`, `termsCheckedOn`, `delivery` stay), and `DATA_SOURCES.md` is regenerated with `npm run sources`, not edited by hand.
- **Not changed:** the wiki's history of the iaBilet decision (`decisions.md`, `glossary.md` call it "POC-only" as the 2026-06 decision it was; the code never shipped the adapter). The one place a living wiki page asserts the adapter exists, if any, is fixed in the same commit: grep `corpus/wiki` and `docs/` for "adapter" next to iaBilet and correct only a present-tense claim.

## Steps

1. Replace the two strings; re-grep `about.iabilet` and `may exist` / `poate exista` first, and note any e2e or unit test that quotes either (none found on 2026-12-11).
2. Change `usedFor`, run `npm run sources`, and check `git diff` shows only that row in `DATA_SOURCES.md`.
3. Fold the outcome into `wiki/ai-tells.md` (owner call 5: answered, no adapter exists, reworded) and `wiki/status.md`; add a log entry; `bash corpus/lint.sh`.

## Files you OWN

`ui/app/lib/i18n.tsx` (the two strings), `shared/src/sources.ts` (the one `usedFor` line), `DATA_SOURCES.md` (generated), and `corpus/`.

## Acceptance

- [ ] `about.iabilet` reads as above in both dictionaries, and "may exist" / "poate exista" is gone.
- [ ] The `iabilet` entry's `usedFor` is changed and `DATA_SOURCES.md` matches `npm run sources` exactly.
- [ ] `npm run check` passes (the shared and backend tests with it: the registry tests still see iaBilet `forbidden`).
- [ ] One shot of the data page's "What we don't do" section at 1280x800 light and 390x844 dark, looked at.
- [ ] `bash corpus/lint.sh` passes.

## Owner steps

- Deploy the UI as usual.

## Outcome (2026-12-11)

Built in 2966ef9, Ready for deploy. Both strings and the registry's `usedFor` read as decided; `npm run sources` moved only
the iaBilet row of `DATA_SOURCES.md`. No test quoted the old text. The glossary's entry claimed an adapter in the
present tense, so it now says none was shipped. `npm run check` passes. The data page was looked at at 1280x800 light
and 390x844 dark, both in English (the switch there opens on the browser's language); the Romanian string is one line
of the same paragraph.
