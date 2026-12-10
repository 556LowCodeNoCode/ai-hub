# Project design — AI Hub

## Overview

A static website plus a Claude Code plugin, both built from one set of Markdown content in this repo. The site (Astro + Starlight) is built by GitHub Actions and served from GitHub Pages at <https://556lowcodenocode.github.io/ai-hub/>. The plugin (`/hub-*` commands) ships a snapshot of the same content inside Claude Code. The repo is the CMS: content changes arrive as pull requests, CI validates skill entries and keeps the documented content counts honest, and a push to `main` redeploys the site. There is no server, no database and no AI at runtime.

## Architecture

```
glossary/ tips/ skills/ usecases/ journeys/   ← Markdown content (frontmatter + body)
        │                         │
        ▼                         ▼
site/ (Astro 6 + Starlight)   plugin/scripts/build-snapshot.mjs → plugin/snapshot/
  prebuild: build-pin-index      │
  astro build → dist/            ▼
  postbuild: rewrite-base-paths  plugin/ (/hub-* commands, run in the user's Claude Code)
        │
        ▼ deploy-pages.yml
GitHub Pages ── browser ── api.github.com (user's own pins gist, client-side only)

pipeline/ ── skill-frontmatter validator (CI on skill PRs)
scripts/  ── content counts, glossary-candidate audit, public-safety check
```

Three Node workspaces (`site/`, `plugin/`, `pipeline/`), each with its own `package.json`, tests and lockfile; no root package.

## Stack

- **TypeScript on Node 22, ESM**, in all three workspaces.
- **Site: Astro 6 + Starlight 0.39** instead of the team's React/Express. The hub is a read-only content site, so it's built statically from Markdown with Pagefind search and nothing to run. Every page renders as a Starlight `splash` page inside `MarketingShell.astro`, so Starlight's sidebar config in `astro.config.mjs` never shows.
- **Hosting: GitHub Pages**, not Azure. The repo is public in the 556LowCodeNoCode org; Pages is free for public repos and needs no bank infrastructure. That's why the content must never hold bank-confidential material.
- **No database.** Content is files. Per-user pins live in each user's own GitHub gist.
- **AI:** none. Nothing in the repo calls a model.
- **Plugin:** esbuild bundles `plugin/src/*.ts` to `plugin/dist/*.mjs` with `packages: "external"`; runtime deps `gray-matter`, `js-yaml`, `open`.
- **Validator** (`pipeline/`): `gray-matter` for frontmatter.
- **Design system:** a three-tier token system (`site/src/styles/tokens/`: primitives → semantic, light and dark → `--sl-color-*` aliases that re-theme Starlight), a declared `@layer` cascade, and 18 portable primitives in `site/src/components/primitives/` (no `@astrojs/starlight` imports). Aesthetic anchor: Linear / Vercel / Stripe. Fonts are Inter and JetBrains Mono via Fontsource.
- **Tests: Vitest in each workspace's `tests/`** (`site/tests`, `plugin/tests`, `pipeline/tests`). Each workspace runs its own suite, and the e2e tests read workspace build output.

## Data

- **Content collections** (`site/src/content.config.ts`). Each collection loads Markdown from a repo-root folder. Every entry has a shared base: `type`, `title`, `audience` (`beginner`/`advanced`/`both`), `topics[]`, `internal`, `authored`, `last_reviewed` (`YYYY-MM-DD`), `external_link`, `deeper_link` (URL or null) and `ai_summary`. On top of that:
  - **skills:** `install_command` (starts `/plugin marketplace add ` or `/plugin install `), `skill_id` (`^[a-z0-9-]+$`), `when_to_use` (≤220), `origin` (`internal`/`external`/`community`), `category`, `status` (`active`/`experimental`/`deprecated`), `maintainer`. Optional: `requires[]`, `time_saved`, `worked_scenario`, `marketplace_command`, `access_request`.
  - **tips:** `topics` limited to `prompting`/`workflow`/`context`/`control`/`safety`.
  - **glossary:** `tldr` (≤160, plain text) and `aliases[]`.
  - **journeys:** type `journey-step`.
  - **usecases:** `business_unit` (10 values), `time_estimate`, `difficulty` (`beginner`/`intermediate`), `order`, `outcome`, `inputs[]`.
- **Build-time indices:** `site/scripts/build-pin-index.ts` writes `site/public/_data/skill-index.json`, `site/public/_data/tip-index.json`, `site/public/_data/use-case-index.json`, `site/public/_data/glossary-index.json`, `site/public/_data/journey-step-index.json`, which `/my-pins/` joins pins against. They are regenerated on every build and also committed.
- **Shortcuts table:** `site/src/data/shortcuts.ts` has 16 key combos, each carrying the Claude Code internal `action` id it was verified against.
- **Browser storage:** `aihub.gh_token`, `aihub.gh_user`, `aihub.gist_id`, `aihub.token_rejected` (pins sign-in), `aihub.os-prefer` (Mac/Windows), and `starlight-theme`.
- **Plugin state:** `$CLAUDE_PLUGIN_DATA/state.json` holds `audience`, ` lastJourney`.

## Integrations

- **GitHub REST API**, from the user's browser only: `GET /user` to validate the token; `GET/POST/PATCH /gists` for the pins file. The token is attached only when the host is exactly `api.github.com`.
- **GitHub Pages** hosts the site; **GitHub Actions** runs the deploy, skill validation, docs-drift and the public-safety check.
- **Outbound links:** `the-agent-daily.org` (News), `claude-code-sandbox.azurewebsites.net` (Sandbox), `github.com/settings/tokens/new?scopes=gist` (sign-in).

## AI

None. The site, the plugin and the CI scripts call no model.

## Security and access

- No sign-in for reading. The site is public.
- Pins: the user pastes a GitHub PAT with only the `gist` scope. It is validated against `GET /user` and kept in `localStorage`. It is only ever sent to `api.github.com`.
- The pins gist is created `public: false`, which on GitHub means **unlisted**: anyone with the URL can read it. The privacy note on `/my-pins/` and in the sign-in modal says so.
- The repo needs no secrets: no workflow reads one, and none is stored in the repository's settings.
- Nothing in the repo or on the built site names the bank or holds a credential. `check-public-safe` enforces it (TR-27).
- Bank-confidential content is not stored in this public repo; it goes through compliance review first.

## Configuration

Every setting, where it comes from and how to obtain it: [configuration-guide.md](configuration-guide.md). In short:
- `PUBLIC_BASE`: the site's base path, set to `/ai-hub` by the deploy workflow.
- `plugin/config.json`: the plugin's URLs, `devMode`, search weights and cache path. Every key is required.
- `config/maintainers.json`: validator config. Every key is required.

## Testing

Vitest per workspace: `cd site && npm test`, `cd plugin && npm test`, `cd pipeline && npm test`. `site` also runs `astro check` in its build. The site's `build-output*` tests build `site/dist` if it's missing. The plugin's e2e tests run the built `dist/*.mjs` against the real snapshot, so run `npm run build` first. The current pass counts sit in the AUTO block of `SCOPE.md`.

## Deployment

- **Site:** `.github/workflows/deploy-pages.yml` builds `site/` with `PUBLIC_BASE=/ai-hub` and deploys to GitHub Pages. It runs on push to `main` touching `site/**`, the content folders or the workflow itself, and on manual dispatch. No Azure environment; `/devdeploy` and `/preprod` don't apply while the hub is on Pages.
- **Plugin:** distributed from this repo's `.claude-plugin/marketplace.json` (`/plugin marketplace add 556LowCodeNoCode/ai-hub`, plugin `ai-hub`). Its built `dist/` is not committed (I-039).

## Requirements

| ID | Requirement | Serves | Requests | Files | Status |
|---|---|---|---|---|---|
| TR-01 | `/` routes newcomers to Foundations, Day 1 and Use Cases and experienced users to the catalogs, shows a demo video, and shows a "content last updated" date taken from the newest `last_reviewed`. | BR-01 | — | `site/src/pages/index.astro`, `site/public/demo/**` | Done |
| TR-02 | Every page renders in `MarketingShell` as a Starlight splash page, with one top nav (sections, Pagefind search, sign-in, light/dark toggle, mobile drawer) and a `/news/` redirect to The Agent Daily. | BR-01, BR-09, BR-10 | — | `site/src/components/MarketingShell.astro`, `site/src/components/SplashAwareHeader.astro`, `site/src/components/SocialIconsOverride.astro`, `site/src/components/Toast.astro`, `site/src/components/overrides/**`, `site/src/styles/search-modal.css` | Done |
| TR-03 | `/skills/` groups skills by `origin` (Built at the bank / Official — from Anthropic / From the community), and each `/skills/<slug>/` page renders the access → marketplace → install → use sequence and a worked scenario. | BR-04 | — | `site/src/pages/skills.astro`, `site/src/pages/skills/**`, `site/src/components/SkillCard.astro`, `site/src/components/AudienceBadge.astro`, `site/src/lib/skill-types.ts`, `skills/**` | Done |
| TR-04 | `/tips/` clusters tips by topic (`control` shown as "Shortcuts"), and each `/tips/<slug>/` page links the next tip. | BR-03 | — | `site/src/pages/tips.astro`, `site/src/pages/tips/**`, `site/src/components/TopicFilter.astro`, `site/src/styles/tip-preview.css`, `site/src/styles/listing-rows.css`, `site/src/scripts/sticky-filter-bar.ts`, `tips/**` | Done |
| TR-05 | Skills and tips carry an All / Beginner / Advanced filter in which `both` entries match either level. The choice is not kept between visits. | BR-03, BR-04 | — | `site/src/components/AudienceFilter.astro` | Done |
| TR-06 | `/glossary/` lists every term with a client-side filter. A build-time remark plugin wraps the first occurrence of each term's slug or alias per rendered segment in a button that opens a definition popover. | BR-05 | — | `site/src/pages/glossary.astro`, `site/src/plugins/remark-glossary-link.ts`, `site/src/lib/glossary-link-string.ts`, `site/src/components/primitives/GlossaryTerm.astro`, `site/src/scripts/glossary-filter.ts`, `glossary/**` | Done |
| TR-07 | Key combos in tips, use cases and journeys open a self-contained popover from `shortcuts.ts`, and the header's Shortcuts entry opens a modal listing all 16 combos in four groups. | BR-06 | — | `site/src/data/shortcuts.ts`, `site/src/plugins/remark-shortcut-link.ts`, `site/src/lib/shortcut-link*.ts`, `site/src/components/primitives/ShortcutKey.astro`, `site/src/components/ShortcutsDialog.astro` | Done |
| TR-08 | `/use-cases/` shows the worked examples by business unit, and each detail page renders `## Step N` sections with Mac/Windows blocks toggled by a remembered OS preference. | BR-02 | — | `site/src/pages/use-cases/**`, `usecases/**` | Done |
| TR-09 | `/start-here/foundations/` and `/start-here/day-1/` render the journeys collection step by step, with glossary and shortcut auto-links. | BR-01 | — | `site/src/pages/start-here/**`, `journeys/**` | Done |
| TR-10 | `/newsletter/` lists issues newest first and shows the selected issue's own HTML in a same-origin `iframe srcdoc`. The build fails when an issue's HTML is missing. | BR-07 | — | — | Dropped 2026-12-10: the newsletter section was removed with its one issue, which was internal to the bank |
| TR-11 | A user signed in with a `gist`-scope PAT can pin skills, tips, use cases, glossary terms and journey steps into `aihub-favorites.json` in their own unlisted gist, and `/my-pins/` lists them against the build-time indices. | BR-08 | — | `site/src/pages/my-pins.astro`, `site/src/components/AuthControls.astro`, `site/src/components/SignInModal.astro`, `site/src/components/PinButton.astro`, `site/src/lib/auth.ts`, `site/src/lib/gist.ts`, `site/src/lib/api-fetch.ts`, `site/src/lib/pin-store.ts`, `site/scripts/build-pin-index.ts`, `site/public/_data/**` | Done |
| TR-12 | `/about/` explains why the hub exists. It is linked from the homepage footer. | BR-01 | — | `site/src/pages/about.astro` | Done |
| TR-13 | All styling comes from the token tiers and portable primitives, with motion that respects reduced-motion. | BR-01 | — | `site/src/styles/tokens/**`, `site/src/styles/content-prose.css`, `site/src/styles/content-chrome.css`, `site/src/styles/motion.css`, `site/src/styles/agentnews-layout.css`, `site/src/components/primitives/*`, `site/src/scripts/motion.ts`, `site/src/components/HomeHero.astro`, `site/src/components/HomeStats.astro`, `site/src/components/TerminalDemo.astro` | Done |
| TR-14 | Content frontmatter is validated at build time against the collection schemas, so an invalid entry fails the build. | BR-01, BR-12 | — | `site/src/content.config.ts`, `site/src/env.d.ts` | Done |
| TR-15 | The site builds (pin indices → `astro check` → `astro build` → base-path rewrite) and deploys to GitHub Pages under `/ai-hub`. | BR-01 | — | `site/astro.config.mjs`, `site/package.json`, `site/tsconfig.json`, `site/.nvmrc`, `site/.gitignore`, `site/scripts/rewrite-base-paths.mjs`, `.github/workflows/deploy-pages.yml` | Done |
| TR-16 | Site behaviour is covered by Vitest: remark plugins, pins, gist, auth, build output. | BR-01 | — | `site/vitest.config.ts`, `site/tests/**` | Done |
| TR-17 | The repo-root marketplace lists the `ai-hub` plugin, whose 10 `/hub-*` command shells run bundled scripts and print their output verbatim. | BR-11 | — | `.claude-plugin/marketplace.json`, `plugin/.claude-plugin/**`, `plugin/commands/**`, `plugin/src/**`, `plugin/config.json`, `plugin/README.md` | In progress |
| TR-18 | The plugin reads a bundled snapshot of glossary, tips, skills and journeys, and `/hub-refresh` updates a local cache from the repo. | BR-11 | — | `plugin/snapshot/**`, `plugin/scripts/build-snapshot.mjs` | In progress |
| TR-19 | The plugin builds with esbuild, type-checks, lints and is covered by Vitest unit and e2e tests. | BR-11 | — | `plugin/package.json`, `plugin/esbuild.config.mjs`, `plugin/tsconfig.json`, `plugin/eslint.config.js`, `plugin/vitest.config.ts`, `plugin/.gitignore`, `plugin/tests/**` | Done |
| TR-20 | The RSS triage runs only on manual dispatch: with feeds enabled it fetches them, dedups by fingerprint and title, triages each item with Azure OpenAI, writes `news/` Markdown and prunes items older than 7 days; with none enabled, as committed, it exits without writing. | BR-17 | — | — | Dropped 2026-12-10: the news triage and everything it gathered were removed |
| TR-21 | A PR that adds or changes `skills/**/*.md` is checked against the skill frontmatter contract, and each failure is annotated on its line. | BR-12 | — | `pipeline/src/validators/**`, `pipeline/tests/validators/**`, `config/maintainers.json`, `.github/workflows/validate-skill-submission.yml` | Done |
| TR-22 | The pipeline workspace builds with `tsc`, lints and tests on Node 22. | BR-12 | — | `pipeline/package.json`, `pipeline/tsconfig.json`, `pipeline/vitest.config.ts`, `pipeline/eslint.config.js`, `pipeline/.nvmrc`, `pipeline/.gitignore` | Done |
| TR-23 | `scripts/sync-doc-counts.mjs` regenerates the content-count AUTO blocks in `SCOPE.md` and `CLAUDE.md`, and the `docs-drift` workflow fails a PR or push whose blocks are stale. | BR-14 | — | `scripts/sync-doc-counts.mjs`, `.github/workflows/docs-drift.yml`, `SCOPE.md` | Done |
| TR-24 | `scripts/audit-glossary-candidates.mjs` scans content for words used but not defined in the glossary and writes a report. | BR-14 | — | `scripts/audit-glossary-candidates.mjs` | In progress |
| TR-25 | Two Azure DevOps pipelines mirror every branch and tag between this repo and its ADO copy, authenticated as a GitHub App, triggered by webhooks with an hourly backstop. | BR-15 | — | — | Dropped 2026-12-10: the mirror files named internal systems and were removed from the public repo |
| TR-26 | Line endings are normalised, secrets, env files and build output are kept out of git. | BR-14 | — | `.gitattributes`, `.gitignore` | Done |
| TR-27 | `scripts/check-public-safe.mjs` fails when a tracked file, a file name or the built site names the bank, points at an internal host or holds something shaped like a credential. The `public-safe` workflow runs it on every push and pull request, on the sources and on the built site. | BR-18 | — | `scripts/check-public-safe.mjs`, `.github/workflows/public-safe.yml` | Done |

## Feature detail

### TR-02 Shell, header and search

The header nav is defined in `SplashAwareHeader.astro`: Foundations, Day 1, Use Cases, Tips, Shortcuts (opens `ShortcutsDialog`), Skills, Glossary, News ↗, Sandbox ↗, My Pins. The brand is the site's name as text, with no logo. The brand link uses `import.meta.env.BASE_URL`, because raw-string attributes aren't base-aware. Theme is stored in `starlight-theme` and defaults to light. Search is Starlight's Pagefind `<Search/>`, re-skinned by `search-modal.css`.

Starlight and `agentnews-layout.css` ship **unlayered** CSS, which beats our `@layer hub.components` rules on the deployed build even when dev looks right. Properties that must win carry `!important`, and new components avoid the `.section`/`.wrap` class names. Detail: `docs/reference/starlight-cascade-gotcha.md`.

### TR-03 The skills catalog

`origin` is a trust signal: `internal` = built at the bank, `external` = maintained by Anthropic, `community` = other third parties. `skills.astro` renders one group per origin value. A value with no group would make its entries vanish from the page. Each entry is verified against its upstream repo before it's published (its `SKILL.md` read, its install command taken from the live `marketplace.json`). The authoring guide is `docs/reference/authoring-skills.md`. On the detail page, `splitTitle()` derives the "Use it" step from the title (I-026).

### TR-06 Glossary auto-link

`remark-glossary-link.ts` indexes each term's **slug and aliases, never its title**, so a hyphenated slug needs a spaced alias (`plan-mode` → `plan mode`) to match prose. It wraps the first occurrence per rendered segment in `<button data-glossary-slug>` as an HTML node. `GlossaryTerm.astro`, injected by `MarketingShell`, inlines the term manifest and hydrates each button into an HTML `popover` (hover, focus, click, Esc; anchored bottom-right, clamped to the viewport). Content-collection `render()` ignores the project `markdown.remarkPlugins`. So every page that renders Markdown through `createMarkdownProcessor()` passes the plugins itself: `glossary.astro`, `start-here/foundations.astro`, `start-here/day-1.astro`, `tips/[slug].astro`, `use-cases/[slug].astro`, `skills/[slug].astro`. Journey pages render each step separately, so each step gets its own first link (I-016). New glossary files need a dev-server restart to appear (I-017). The authoring guide is `docs/reference/authoring-glossary-terms.md`.

### TR-07 Shortcuts

`shortcuts.ts` is the single source. An entry goes in only if the combo exists in the Claude Code binary's keybinding table; its `action` id (e.g. `chat:stash`) is the audit trail to re-check on a new release. The popover is the complete answer: keys, alternate spellings, what it does, how it behaves, and a ruled-off "Use it when" line. There is deliberately no `/shortcuts/` page and no link out of the popover. `remark-shortcut-link.ts` is registered **after** the glossary plugin on tips, use-case and journey pages. It skips the `html` nodes the glossary plugin emits, so the two never wrap the same span. The topic enum value stays `control`; `TopicFilter.astro` labels it "Shortcuts".

### TR-08 Use cases

Mac/Windows commands sit in `<div data-os="mac">` / `<div data-os="windows">` blocks. They come from `set:html` Markdown and so carry no Astro scope hash, which means the per-OS visibility rules in `use-cases/[slug].astro` must be wrapped in `:global()`. Every page ends with a "make Claude prove it" check and a "Level up" interactive-HTML step. Workspaces live under `~/Desktop/claude-lab/<name>`.

### TR-11 Pins and the gist contract

- **Sign-in.** The PAT is validated with `GET https://api.github.com/user`. Then `aihub.gh_token` and `aihub.gh_user` are set. The first pin finds the gist by scanning `GET /gists` for the file `aihub-favorites.json`, or creates it with `public: false`, and caches its id in `aihub.gist_id`.
- **Document.** ` "schema_version": 1 ] }`, ` "favourites": [ { "type" ] }`, ` "slug" ] }`, ` "pinned_at": "YYYY-MM-DD"  ] }`. `type` is one of `skill`, `tip`, `use-case`, `glossary`, `journey-step`. Records are unique by `(type, slug)`. Adding is idempotent, and new records are prepended.
- **Writes.** Read-modify-write: GET the gist, change the array, PATCH the file. Last write wins, and there's no ETag.
- **Legacy shapes.** A root array, or a document without `schema_version`, is read as version 1 with a one-time warning, and rewritten wrapped on the next pin. An unknown `schema_version` is refused.
- **Errors.** `gist.ts` throws named errors:
  - `TokenInvalidError` (401): signs the user out.
  - `GistNotFoundError` (404 on the cached id): re-discovers once, then reports.
  - `RateLimitedError` (429): toast, no retry.
  - `GistSchemaError`: reports, no repair.
- **Display.** `/my-pins/` dims pins whose slug is missing from the build-time index and offers to unpin them. Skill pins link to the catalog rather than the skill (I-010).
- **Duplicate gists.** If two gists hold the file, `GET /gists` order (`updated_at` descending) decides: the last-updated one wins.

### TR-15 Build and base path

`astro.config.mjs` reads `base` from `process.env.PUBLIC_BASE`, with `site` set to `https://556lowcodenocode.github.io` and `trailingSlash: 'always'`. After the build, `rewrite-base-paths.mjs` prefixes the known top-level routes in `href`, `src`, `action`, `data-pin-href` and `content` attributes, because Astro doesn't prefix them. It does nothing when `PUBLIC_BASE` is unset.

### TR-17 Plugin commands

| Command | What it does |
|---|---|
| `/hub` | Menu: counts per section after the audience filter, the filter, the last journey, the site URL. |
| `/hub-search <query>` | Ranked full-text search (title ×5, topics ×3, body ×1). |
| `/hub-tips [topic]`, `/hub-skills [topic]` | Listings, filtered by audience. |
| `/hub-glossary <term>` | Looks a term up by slug or title (first word only), with related terms. |
| `/hub-onboard [journey]` | Lists or prints a journey, remembered as `lastJourney`. |
| `/hub-install <skill-id>` | Prints the skill's install command. |
| `/hub-audience beginner\|advanced\|both` | Sets the filter. |
| `/hub-refresh` | Shallow-clones or pulls the repo into `~/.cache/ai-hub/snapshot`. |
| `/hub-open [section] [subsection]` | Opens the site. It probes the URL first only when `devMode` is true. `HUB_OPEN_SKIP=1` prints the URL instead of opening it. |

Errors print as `E_<CODE>` with a fixed exit code. Known gaps:
- `dist/` and the runtime deps don't ship (I-039).
- `/hub-refresh` breaks content commands (I-040).
- `/hub-open`'s section list is out of date with the site (I-043).

### TR-18 Snapshot

`npm run build:snapshot` (run by hand) mirrors `glossary/`, `tips/`, `skills/` and `journeys/` into `plugin/snapshot/` and writes `.snapshot-meta.json` with `generatedAt` and `sourceCommit`. The refresh cache wins over the bundled snapshot once it's non-empty.

### TR-21 Validating skill PRs

`pipeline/src/validators/skill.ts` enforces 17 numbered rules plus two extra checks:
- the required fields are present
- `type: skill`
- the enums: `audience`, `category`, `origin`, `status`
- `topics` is a non-empty array
- `internal` is a boolean
- `authored` and `last_reviewed` are `YYYY-MM-DD`
- `external_link` is null or a URL that answers a 10 s HEAD (429 and 5xx count as reachable)
- `deeper_link` is null or a URL
- `ai_summary` is non-empty
- `when_to_use` is at most 220 characters
- the `install_command` prefix
- the `skill_id` pattern, and the file basename equals `<skill_id>.md`
- `maintainer` matches `^@[a-zA-Z0-9-]+$` or a `team_aliases` entry from `config/maintainers.json`
- `requires`, when present, is a string array

The CLI prints `::error file=…,line=1::` annotations, then exits 1 when a file fails and 2 on an unexpected error. Tool doc: `docs/tools/skill-validator.md`.

### TR-23 Content counts

The script counts top-level `*.md` in `glossary`, `tips`, `skills`, `journeys` and `usecases`, and rewrites the text between the `<!-- AUTO:counts -->` markers in `SCOPE.md` and `CLAUDE.md`. With `--with-tests` it also fills `<!-- AUTO:tests -->` in `SCOPE.md` from each workspace's `npm test`. A missing marker throws. `docs-drift.yml` runs `--check` on PRs touching those docs or the content, on every push to `main`, and weekly with tests. The weekly run can't pass while a suite fails (I-044).

### TR-27 Public-safety check

`node scripts/check-public-safe.mjs` scans every tracked or untracked-but-not-ignored file; `node scripts/check-public-safe.mjs site/dist` scans a folder such as the built site. It reports `file:line` for each finding and exits 1 on any. Three rules: the bank's names (short name, full name in English and Greek), internal hosts (Azure DevOps, SharePoint, Key Vault, SQL hosts, private IP ranges) and credential shapes (GitHub, Anthropic, OpenAI, AWS, Slack and Google keys, private keys, JWTs, storage keys). A file name carrying the bank's short name is a finding too. Lockfiles and binary files are skipped; images and video are reviewed by eye before they are added. Tool doc: `docs/tools/public-safe-check.md`.
