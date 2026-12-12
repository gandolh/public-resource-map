# Brief 16: Security updates: React Router, Node 24.24.0 and SQLite

**Depends on:** Step 1 waits for my-personal-skills 70 (house-style 1.9.0); the other steps don't.

**Builder:** Sonnet: pinned versions and the checks that prove them.

**Before you start:** run `brief-board guide`.

## Context

`npm audit` reports 52 findings here, most in the docs site's build. React Router's are in the app, though only in server rendering, which the map has switched off. This brief takes them to zero and moves the image's Node past two security releases.

It comes from an audit of every dependency in the estate on 2026-12-12. A package moves for one of three reasons: a known fault, the end of its support, or a fix this repo needs. A newer version alone is not a reason.

## What reaches the running app

In the browser app: `react-router`, whose faults are in server rendering (`ssr: false` here). No finding is in the running API. CivicMap is switched off on the server today, so nothing waits on this.

## What changes

| Folder | `npm audit` today | After |
|---|---|---|
| root | 52 (2 critical, 25 high, 25 moderate) | 0 |

The After column was tested on a copy of each lockfile. On 2026-12-12 that lockfile also went through an install, the typecheck, the tests and a build in a container on Node 26.15.0; Brief 17 has the result. No lint, no image build and no run on Node 24 yet; that is this brief's job.

| Package | Now | To | Where | Why |
|---|---|---|---|---|
| `better-sqlite3` | 12.11.1 | 13.2.0 | `backend/package.json` | SQLite 3.54.1, prebuilt bindings (no install script needed), a fix for a start that can hang on a DNS lookup |
| `@types/better-sqlite3` | 7.6.13 | 9.6.0 | `backend/package.json` | goes with it |
| `@react-router/node` | 8.5.0 | 8.5.4 | `ui/package.json` | goes with it |
| `react-router` | 8.5.0 | 8.5.4 | `ui/package.json` | prototype pollution and a denial of service while rendering on a server |
| `@react-router/dev` | 8.5.0 | 8.5.4 | `ui/package.json` | goes with it |

Add to `overrides` in the root `package.json`, keeping the entries already there:

```json
{
  "sockjs": {
    "uuid": "^11.1.1",
    "websocket-driver": "^0.8.3"
  },
  "css-what": "^8.1.0",
  "typedoc": {
    "minimatch": "^11.0.12"
  }
}
```

- `sockjs`: the docs' dev server (`websocket-driver`, **critical**, `uuid`)
- `css-what`: a crafted CSS selector overflows the parser, under the docs' build tools
- `typedoc`: a crafted pattern exhausts `minimatch`, under the API reference generator

These follow inside the ranges the lockfile already allows: `body-parser` 1.20.9, `cross-spawn` 7.1.2, `follow-redirects` 1.16.3, `http-proxy-middleware` 2.0.12, `image-size` 2.3.0, `joi` 17.13.9, `minimatch` 11.0.12, `serialize-javascript` 7.1.5, `terser` 5.51.4, `websocket-driver` 0.8.3, `ws` 7.5.15 and 8.23.2.

| Image | Now | To | Why |
|---|---|---|---|
| Node, in `infrastructure/Dockerfile` | 24.22.1 | 24.24.0 | two security releases (2026-11-10 and 2026-12-07): faults in the HTTP parser, HTTP/2 and TLS that a request can reach |

## Decisions

All settled. None is open.

- **The three React Router packages move in one command**, or npm stops on a peer conflict: `npm install --ignore-scripts -w ui react-router@8.5.4 @react-router/node@8.5.4 @react-router/dev@8.5.4`. In the audit's test the first run still stopped with `ERESOLVE`, and the same command again went through. Don't use `--force` or `--legacy-peer-deps`.
- **Node 26 comes next, in Brief 17.** 24.24.0 is the safe stop on the way, and the fallback. Built in one run, the two need one image build, after Brief 17.
- **If one new version breaks something a small change can't fix, leave that one at its old version**, finish the rest, and say so in the outcome and in a todo. Nothing here is worth a rewrite.
- **Never `npm audit fix --force`.** What it offers here are downgrades.

## What to do

1. House-style first, as its own commit: `npm run house-style:sync -- house-style-v1.9.0`, then `eslint` 10.17.0 and `typescript-eslint` 8.75.0 in the `package.json` beside it. Fix what the newer lint finds without lowering a rule.
2. Set the versions and the overrides above. Then `npm install --ignore-scripts`, and `npm update --ignore-scripts serialize-javascript postcss-selector-parser websocket-driver minimatch image-size uuid css-what`, because a plain install keeps the old copies the lockfile already holds. Then `npm audit fix --ignore-scripts`.
3. Install scripts: `npm install-scripts ls`, then `npm install-scripts deny better-sqlite3`. Version 13 ships its binding, so it needs no approval; delete an old `better-sqlite3@...: true` line from `allowScripts`. Then `npm ci`, which has to pass with `strict-allow-scripts=true`.
4. The image, as its own commit: the new Node in the files named above. Then `grep -rn '24\.22\.1\|bookworm' --include='*.md' docs corpus/wiki README.md`: change the lines that say what runs today, and leave the dated ones.
5. Run `npm run check` at the root, and the docs build in `docs`.
6. Don't build the image: the controller does that after the hand-back.

## Files you OWN

- Every `package.json` named above, and `package-lock.json`
- `vendor/house-style/`, through the sync only
- `infrastructure/Dockerfile`
- `corpus/wiki/status.md`, the pages that name a version, `corpus/log.md`

## Files you must NOT touch

- The app's source, except where a new version's types or lint force a change. Name each one in the outcome.
- The lint rules and the compiler's flags, and any `.env`

## Acceptance

- `npm audit` reports 0, and `npm ci` passes with install scripts still blocked.
- The checks of the last step all exit 0, and the docs build reports no broken link.
- The map, a place page and the notifications bell work in a browser.
- The controller's image build passes, its container answers its health check, and `node --version` in it says v24.24.0. No stack deploys it today.
- `bash corpus/lint.sh` is clean.
