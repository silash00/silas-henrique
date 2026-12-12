# AGENTS.md

## Cursor Cloud specific instructions

This is a single static frontend app — **v1.0.0** of the personal site (React 19 + TypeScript 6 + Vite 8 + Tailwind CSS v4). There is no backend, database, or external service — only the Vite dev server is needed to run the product end to end.

- Node.js is pinned to Active LTS major `24` via `.nvmrc` and `package.json` `engines` (`^24.0.0`). CI/deploy read `.nvmrc`.
- Use the public npm registry (project `.npmrc`). Do not rely on a private/CodeArtifact registry for this repo.
- TypeScript stays on `~6.0.x` while `typescript-eslint` peer range is `<6.1.0` — do not bump to TypeScript 7 until the ESLint toolchain supports it.
- Standard commands live in `package.json` (`dev`, `build`, `lint`, `preview`, `format`, `format:check`, `check`). No test framework is configured.
- Dev server: `npm run dev` serves at `http://localhost:5173/` (`base: '/'` in `vite.config.ts`).
- `npm run check` runs typecheck (`tsc -b`), ESLint, and Prettier check — use this before claiming work is done.
- Build (`npm run build`) runs `tsc -b`, `vite build`, an SSR build of `src/entry-server.tsx` into `.ssr/`, then `scripts/prerender.mjs`, which writes the full page markup and per-language head tags into `dist/index.html` (pt-BR) and `dist/en/index.html` (en-US). The client hydrates that HTML, so the first render must not depend on browser-only state (read it after mount or via `useSyncExternalStore` with a server snapshot).
- Language comes from the URL: `/` is pt-BR, `/en/` is en-US (`localeFromPath` / `pathForLocale` in `src/i18n`). Nothing redirects by browser language; `LocaleSuggestion` offers the other version instead. Keep `public/sitemap.xml` hreflang entries in sync if routes change.
- The dev server serves an empty root (no prerender); use `npm run build && npm run preview` to check the prerendered pages and hydration.
- PRs to `main` run the CI workflow (`.github/workflows/ci.yml`); pushes to `main` build and deploy to GitHub Pages.
- Production URL: `https://silashenrique.dev`.
