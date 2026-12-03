# Primitive Systems

An **agentic component library** for Primitive 8 apps. Everyday UI (buttons, forms, cards, menus, dialogs, tables, navigation…) defined once, generated for **Astro, Next.js (React/TSX), Svelte, Tailwind, plain HTML and SCSS**, and served to agents through **MCP, HTTP, a CLI, a skill and a `<p8-*>` runtime**.

Docs + live playground: https://system.primitive8.cc

## For agents (start here)

| Way | How |
| --- | --- |
| **MCP (remote)** | `claude mcp add --transport http primitive-systems https://system.primitive8.cc/mcp` |
| **MCP (local)** | `pnpm install && pnpm mcp` (stdio) |
| **Skill** | copy `skills/primitive-systems/SKILL.md` to `.claude/skills/primitive-systems/SKILL.md` |
| **HTTP** | `https://system.primitive8.cc/api/components`, `/code`, `/compose`, `/search?q=`, `/rules`, `/tokens`, `/theme`, `/lint` |
| **CLI** | `npx primitive add button --framework react` · `search` · `info` · `lint` · `theme` · `tokens` · `rules` |
| **Zero build** | `<script src="https://system.primitive8.cc/p8.js"></script>` → `<p8-button variant="primary">Save</p8-button>` |
| **llms.txt** | https://system.primitive8.cc/llms.txt |

MCP tools: `list_templates`, `get_template`, `diff_component`, `list_versions`, `list_components`, `get_component` (props + do/don't guidelines), `get_code`, `compose_code`, `search_components`, `get_rules`, `get_tokens`, `build_theme`, `lint_code`, `get_install`, `get_changelog`.

Release history: `/changelog` (site), `GET /api/changelog` (JSON), and `get_changelog` (MCP).

## Rules and checks

- **System brief:** [SYSTEM.md](SYSTEM.md) — how anything built with the library looks, spaces, reads and behaves.
- **Rule book:** [RULEBOOK.md](RULEBOOK.md) — 4/8 grid, 12px controls, 16/12 surfaces, default gap 12, menu 6/4, one stroke, dim focus, 14/16 icons from the Primitive8 pack, accessibility. Source of truth: `src/rules/rulebook.ts`.
- **Check book:** [CHECKBOOK.md](CHECKBOOK.md) — `pnpm rules` checks every component's style rules and rendered markup against the rule book (tokens-only, grid, control/surface padding, gaps, type scale, hairline, focus, disabled, icons, ARIA, labels, contrast). It runs inside `pnpm test`.
- **Lint your own code:** `npx primitive lint src` flags off-grid padding/margin/radius, gaps other than 4/8/12, raw hex colours and missing labels; add `--fix` (MCP: `lint_code` with `fix: true`) to correct them and list every change.
- **Scan a project:** `npx primitive scan src` (MCP `scan_code`) lists every raw button, input, select, table, dialog and hand-rolled card/modal, plus MUI/Chakra/Ant/shadcn components, with the swap, props and command for each, and your adoption %.
- **From a situation:** `npx primitive suggest "user has no projects yet"` (MCP `suggest_ui`) returns the component with props and house-voice wording; `suggest_copy` / `check_copy` write and check UI text.
- **Brief mode:** `brief: true` (HTTP `?brief=1`) returns only props and the snippet for agents low on context.
- **Docs search:** ⌘K / Ctrl+K on any docs page.
- **Templates:** whole screens (sign-in, settings, dashboard, list-to-detail, empty page) at `/templates` and through `list_templates` / `get_template`.
- **Versions:** `list_versions`, `diff_component` and a `version` argument on `get_component` / `get_code` show what changed between releases, with migration hints (snapshots are rebuilt from real release history).
- **Themes:** `npx primitive theme --ink "#111" --canvas "#fff" --radius 12 --out theme.css` derives the whole token file and checks contrast.

## Develop

```bash
pnpm install
pnpm dev          # docs site at http://localhost:4321
pnpm test         # vitest: schemas, snapshots (6 frameworks), behavior (jsdom), rules, API, MCP, runtime, CLI
pnpm test:e2e     # playwright against the docs site
pnpm rules        # run the check book; pnpm rules:md regenerates RULEBOOK.md / CHECKBOOK.md
pnpm build        # runtime + API + CLI bundles, then the static site
```

## Cloudflare Pages deploy

`primitive-systems` is a Direct Upload Cloudflare Pages project (`system.primitive8.cc`, `primitive-systems.pages.dev`). No GitHub repo is connected, so a git push does not deploy. The project already has the `nodejs_compat` compatibility flag. There are no R2, KV, or D1 bindings, and no Pages env vars (usage tracking stays in-memory unless you later add Upstash `UPSTASH_REDIS_REST_*` or `KV_REST_API_*` secrets on the project).

Always use `npm run build:cf` (or `pnpm build:cf`) before `wrangler pages deploy dist`. A bare `pnpm build` or `npm run build` only writes the static site; `cfw/build.mjs` is what generates `dist/_worker.js`, which serves `/api/*` and `/mcp`. Deploying `dist` without `_worker.js` wipes the HTTP API and the remote MCP server.

```sh
git pull
pnpm install
pnpm deploy:cf:preview   # build + upload to the preview branch
pnpm deploy:cf           # build + upload to production (main)
```

Or, step by step:

```sh
pnpm build:cf            # full site build + bundle dist/_worker.js
npx wrangler pages deploy dist --project-name=primitive-systems --branch=preview
npx wrangler pages deploy dist --project-name=primitive-systems --branch=main
```

`npm i` / `npm run deploy:cf:preview` / `npm run deploy:cf` work the same way. Prefer `pnpm` here because this repo's lockfile is `pnpm-lock.yaml`.

A component is one definition in `src/components/` (props, style rules over named tokens, a framework-agnostic node tree) plus do/don't guidelines in `src/components/guidelines.ts`. Everything else — six code outputs, behavior script, docs page, MCP/HTTP payloads — is generated.

Name, tagline and URL live only in `src/config/site.ts`. Icons come only from https://factory.primitive8.cc/icons.

## License

MIT — see [LICENSE](LICENSE).
