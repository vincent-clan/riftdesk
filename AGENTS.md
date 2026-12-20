# AGENTS.md

## Scope

Work confined to this repository. Reads, writes, and commands all stay inside the project root; anything above it is off-limits, and reaching outside it is something to ask about first.

Scratch lives in `.tmp/` at the project root — one directory, already gitignored. Every temporary artifact (drafts, generated output, debug logs, probe scripts) goes there, so the worktree ends up exactly as the user left it. Files that are part of the change itself go to their real home in the tree, not to `.tmp/`.

## Project map

RiftDesk is a Nuxt 4 browser VNC client. One process serves the UI and upgrades `/ws` into a WebSocket → TCP bridge to a VNC server; binary RFB frames pass straight through. Package manager: Bun (`bun@1.4.4`); production runtime: Node 22+.

### Key paths

- `nuxt.config.ts` — Nitro websocket experiment, `runtimeConfig.public.vncHost/vncPort` from `VNC_HOST`/`VNC_PORT`, `<main>` root tag, default `<html lang="zh-CN">`, `typescript.strict: false`.
- `app/pages/index.vue` — landing page (loads the design system from `public/assets/`).
- `app/pages/console.vue` — `/console` page shell (head/meta, full-height dark shell) wrapping `RiftConsole`.
- `app/components/RiftConsole.vue` — the console: connection form, RFB lifecycle (`~/vnc/core/rfb.js` dynamically imported), clipboard, shortcuts, quality presets, fullscreen, queueing. Also used in `preview` mode on the landing page.
- `app/components/LangSwitch.vue`, `app/components/GithubLink.vue` — shared UI pieces.
- `app/composables/useRiftI18n.ts` — `useRiftI18n()` / `useRiftLanguage()`; language in Nuxt state + `localStorage` key `riftdesk.language` (default `zh`), `t()` with `{var}` interpolation.
- `app/i18n/messages.ts` — all UI strings for `zh` and `en` under a flat key map (`meta.*`, `nav.*`, landing copy, `c.*` console keys). Add both languages together.
- `app/vnc/core/` — vendored noVNC RFB client from the `vince-whale/noVNC` fork (MPL 2.0, see `app/vnc/LICENSE.txt`, `AUTHORS`). Entry: `rfb.js`; also `clipboard.js`, `websock.js`, `display.js`, `decoders/`, `input/`, `crypto/`, `util/`, `vendor/pako`. Project-specific clipboard/OS-detection edits live in `rfb.js` and `util/strings.js`; keep upstream style.
- `server/routes/ws.ts` — Nitro `/ws` handler: validates `host`/`port` query (falls back to `VNC_HOST`/`VNC_PORT`, default `127.0.0.1:5900`), opens a TCP socket, forwards binary frames both ways, closes the peer on errors.
- `server/middleware/legacy-redirect.ts` — 302 `/vnc.html` and `/vnc_lite.html` → `/console`, preserving query.
- `public/` — static assets: `assets/` design-system CSS/JS + icons, `demo/remote-desktop.png`, `css/landing.css`, `favicon.svg`, `share.jpg`.
- `docs/` — VitePress site (English root, `docs/zh/` Chinese mirror). `docs/.vitepress/config.mts` defines both locales' nav/sidebar — update both when adding a page. Theme in `docs/.vitepress/theme/`.
- `README.md` / `README.zh-CN.md` — user-facing overview, env vars, URL params.
- `.env.example` — `HOST`, `PORT`, `VNC_HOST`, `VNC_PORT`.
- `names.json` — name research note; not used by the app.

### Commands

- `bun run dev` — dev server at `127.0.0.1:3000` (`/`, `/console`).
- `bun run build` / `bun run start` — production build and start (reads `.env`).
- `bun run docs:dev` / `docs:build` / `docs:preview` — VitePress docs (port 5173).
- No test suite or linter is configured.

### Generated / ignored

- `.nuxt/`, `.output/`, `node_modules/`, `docs/.vitepress/cache`, `docs/.vitepress/dist` — generated, never edit.
- `.tmp/` — scratch (see Scope). `.env` is untracked; copy from `.env.example`.