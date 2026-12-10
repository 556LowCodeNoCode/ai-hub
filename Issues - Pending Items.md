# Issues - Pending Items

Open topics for AI Hub: bugs, decisions to take, questions for the business, risks and tasks. The most critical first.

## Status

- **Not live yet:** the repo is private until the owner has reviewed it; Pages is switched on when it goes public.
- **Broken for users:** the `/hub-*` plugin doesn't run from a marketplace install (I-039), `/hub-refresh` breaks it (I-040), and `/hub-open` sections are stale (I-043). Fix these before anyone is pointed at the plugin (I-005).
- **Owed next by the team:** CI hygiene (I-044); retargeting the count sync off `SCOPE.md` (I-050) and repointing code comments at the TRs (I-049); site dead code (I-047).
- **Waiting on others:** the business confirming the BRs written from code (I-051), the never-built asks (I-053) and the reset of earlier pins (I-058).

## Pending

### I-058 Pins saved before the rename are not found
- **Type:** question
- **Raised:** 2026-12-10 · **Owner:** business owner
- **Detail:** The pins file in each user's gist and the browser storage keys carried the bank's name and were renamed (`aihub-favorites.json`, `aihub.*`). Colleagues who pinned items before sign in again and start with an empty list; their old gist stays on their own account.
- **Next step:** the business owner says whether that is acceptable for the few testers, or whether they should be told how to rename their gist file.

### I-039 Plugin commands have no scripts after a marketplace install
- **Type:** bug
- **Raised:** 2026-11-23 · **Owner:** —
- **Detail:** Every command shell runs `${CLAUDE_PLUGIN_ROOT}/dist/<cmd>.mjs`, but the root `.gitignore` ignores `dist/`, so `plugin/dist/` isn't in the repo. esbuild bundles with `packages: "external"`, so `gray-matter`, `js-yaml` and `open` would also need a `node_modules` nobody installs. The tests pass only because this machine has a local build. Found while running the baseline cleanup (BUG-001).
- **Next step:** commit a self-contained bundle (drop `packages: "external"`, stop ignoring `plugin/dist/`), then verify with I-005.

### I-040 `/hub-refresh` breaks every content command
- **Type:** bug
- **Raised:** 2026-11-23 · **Owner:** —
- **Detail:** The refresh cache is a shallow clone of the whole repo. `resolveSnapshotPath()` prefers it once non-empty, and `bootstrap()` then can't find `.snapshot-meta.json` at the repo root, so it throws `SnapshotMissingError` (`plugin/src/lib/snapshot.ts`). Found while running the baseline cleanup (BUG-002).
- **Next step:** resolve the snapshot inside the cache at `plugin/snapshot/`, or write the meta file at refresh time.

### I-043 `/hub-open` sections don't match the site
- **Type:** bug
- **Raised:** 2026-11-23 · **Owner:** —
- **Detail:** `plugin/src/lib/url-builder.ts` accepts `journeys`, `start-here` and `week-1`, which have no page, and rejects `foundations`, `use-cases`, `newsletter`, `my-pins` and `about`, which do. `plugin/commands/hub-open.md` gives `/hub-open news` as an example (it throws) and says dev mode is the default (`devMode` is `false`). `/hub-glossary plan mode` reads only `plan`.
- **Next step:** align the section list with `site/src/pages`, fix the command shell text, and join all args in `/hub-glossary`.

### I-044 Weekly docs-drift check can't pass
- **Type:** bug
- **Raised:** 2026-11-23 · **Owner:** —
- **Detail:** `sync-doc-counts.mjs` parses `Tests N passed`, which doesn't match vitest's `Tests 2 failed | 203 passed (205)`, so a suite with failures renders as "—".
- **Next step:** make the parser read failed-plus-passed lines.

### I-047 Dead code and stale comments in the site
- **Type:** task
- **Raised:** 2026-11-23 · **Owner:** —
- **Detail:** Not used by any page:
  - components `HomeHero`, `HomeStats`, `SkillCard`, `TerminalDemo`
  - primitives `Kbd`, `Split`, `Grid`, `StepIndicator`, `MotionReveal`
  - `lib/skill-types.ts`, `lib/shortcut-link-string.ts`
  - the Starlight `sidebar` in `astro.config.mjs`, which never renders on splash pages
  - the `journey-step` pin index (no journey page has a pin button)

  Also: `my-pins.astro` keeps a `news` label; the `AudienceFilter.astro` header says the choice persists, which it doesn't; and `site/public/_data/*.json` is committed although every build regenerates it. `index.astro` hides collection errors behind `getCollection(c).catch(() => [])`, a fallback the no-fallback rule forbids.
- **Next step:** delete the unused files, fix the comments, remove the fallback, and gitignore `public/_data/`.

### I-049 Code comments point at retired or archived docs
- **Type:** task
- **Raised:** 2026-11-23 · **Owner:** —
- **Detail:** CSS, TS and test comments still cite documents that no longer exist (the archived design, research and investigation notes, `DECISIONS.md`) and `Issues - Pending Items.md` item numbers.
- **Next step:** point each comment at its TR (`see TR-NN in docs/design/project-design.md`).

### I-050 Content counts are written into `SCOPE.md` and `CLAUDE.md`
- **Type:** task
- **Raised:** 2026-11-23 · **Owner:** —
- **Detail:** `scripts/sync-doc-counts.mjs` and `docs-drift.yml` read and write AUTO blocks in `SCOPE.md` and `CLAUDE.md`. That's why `SCOPE.md` survives as a stub and CLAUDE.md carries a counts table every session loads.
- **Next step:** retarget the script and workflows at one block in `README.md`, then retire `SCOPE.md`.

### I-053 Asks from earlier scope notes and user testing that were never built
- **Type:** question
- **Raised:** 2026-11-23 · **Owner:** business owner
- **Detail:** An earlier cleanup retired the old scope notes and UAT reports. These asks in them were never built, and nobody has said whether they're still wanted:
  - a Week-1 journey
  - by-role journeys (backend, data scientist, ML engineer)
  - screenshots and a "how the pieces fit" diagram
  - a Greek or bilingual UI
  - pinning without a GitHub account (and whether My Pins is used at all)
  - automatic plugin version bumps when content changes
  - analytics on what newcomers click
  - a war-stories / post-mortem pillar
  - a footer with a contact channel
  - which newcomer is the proof-of-life user
  - whether the plugin should also be listed in `556LowCodeNoCode/Skills`
- **Next step:** the business owner marks each one as wanted (it becomes a BR) or dropped.

### I-051 Requirements written from the code need business confirmation
- **Type:** question
- **Raised:** 2026-11-23 · **Owner:** —
- **Detail:** There was no business requirements document. BR-01 to BR-15 and BR-17 in `docs/design/project-functions.md` were written from the code and the retired functional contract.
- **Next step:** the business owner reads the BR table and confirms or corrects each row.

### I-020 Starlight CSS ships unlayered and beats `@layer hub.components` in production
- **Type:** risk
- **Raised:** 2026-05-26 · **Owner:** —
- **Detail:** Unlayered rules beat any `@layer` block, so Starlight's and `agentnews-layout.css`'s rules win on the deployed site while looking fine locally. Patched twice with `!important`. Detail: `docs/reference/starlight-cascade-gotcha.md`.
- **Next step:** wrap the Starlight and agentnews imports in `@layer starlight, agentnews;` through a Vite/PostCSS step, then drop the `!important` workarounds.

### I-005 Marketplace install not verified end to end
- **Type:** task
- **Raised:** 2026-05-19 · **Owner:** —
- **Detail:** Tests cover parsing of `marketplace.json` and `plugin.json`, but nobody has run a fresh `/plugin marketplace add` and checked that every `/hub-*` command appears.
- **Next step:** in a clean Claude Code session, add the marketplace, install `ai-hub` and run each command once.

### I-027 `skills/gsd.md` maintainer handle fails the skill validator
- **Type:** bug
- **Raised:** 2026-09-15 · **Owner:** —
- **Detail:** `MAINTAINER_HANDLE_RE = /^@[a-zA-Z0-9-]+$/` in `pipeline/src/validators/skill.ts` rejects `@TÂCHES`. The workflow only checks changed files, so it has never fired. Related: the only `team_aliases` entry, `@ai-team`, already matches the regex, so the allowlist changes nothing.
- **Next step:** replace the handle with the maintainer's real GitHub handle, or allow Unicode letters in the regex.

### I-026 Skill detail page shows a slash command for model-invoked skills
- **Type:** bug
- **Raised:** 2026-09-15 · **Owner:** —
- **Detail:** `splitTitle()` in `site/src/pages/skills/[slug].astro` always prefixes `/` to the title, so `document-skills` shows `/document-skills`, which doesn't exist. Those skills fire when you mention the file.
- **Next step:** add an optional `invocation` frontmatter key, or render a plain-language line for model-invoked skills.

### I-012 SignInModal renders twice on content-detail pages
- **Type:** bug
- **Raised:** 2026-05-26 · **Owner:** —
- **Detail:** Starlight mounts `SocialIcons` in the header and in the mobile drawer, so the modal `<dialog>` appears twice with duplicate ids. Only the first one is wired up. It works visually.
- **Next step:** mount `SignInModal` once at page level instead of inside `SocialIconsOverride`.

### I-025 Six Claude Code claims left out of the tips as unverified
- **Type:** task
- **Raised:** 2026-09-15 · **Owner:** —
- **Detail:** These couldn't be confirmed against the CLI binary, so they were left out: `Ctrl+S` as prompt-history search (contradicted: it is `chat:stash`), the `/config` → output-style → concise path, the mobile-push setting name, the four telemetry env-var names, the exact spelling of `cleanupPeriodDays`, and "show clear context on plan accept".
- **Next step:** test each in a live interactive session and add the real ones as tips.

### I-023 Real GitHub token-page screenshot for SignInModal step 1
- **Type:** task
- **Raised:** 2026-05-27 · **Owner:** —
- **Detail:** `site/src/components/SignInModal.astro` (`.hub-signin__preview`) shows a CSS/HTML mock of GitHub's token-creation page.
- **Next step:** while signed in, capture `github.com/settings/tokens/new?scopes=gist&description=AI Hub` as `github-token-page.png` in the site's `public/brand` folder and replace the mock with one `<img>`.

### I-024 PinType union is restated in several places
- **Type:** task
- **Raised:** 2026-06-08 · **Owner:** —
- **Detail:** The pin-type tuple lives in `site/src/lib/gist.ts` and again in `pin-store.ts` (`isPinType`), `PinButton.astro` (twice) and `scripts/build-pin-index.ts`.
- **Next step:** export the type from `gist.ts` and import it everywhere.

### I-019 Leftover focus-ring primitive points at a violet token
- **Type:** task
- **Raised:** 2026-05-26 · **Owner:** —
- **Detail:** `--hub-sh-focus-ring` in `site/src/styles/tokens/primitives.css` still references `--hub-c-violet-500`. The semantic layer overrides it, so nothing shows, but resetting the token would bring it back.
- **Next step:** point the primitive at the current focus colour.

### I-017 New glossary files need a dev-server restart
- **Type:** risk
- **Raised:** 2026-05-25 · **Owner:** —
- **Detail:** Astro 6's content-collection data store survives config-touch reloads, so a new `glossary/*.md` doesn't appear until `npm run dev` restarts. The workaround is in `docs/reference/authoring-glossary-terms.md`.
- **Next step:** none needed; revisit on the next Astro upgrade.

### I-015 Manual `createMarkdownProcessor()` calls must pass the remark plugins
- **Type:** risk
- **Raised:** 2026-05-25 · **Owner:** —
- **Detail:** Project-level `markdown.remarkPlugins` don't reach direct `createMarkdownProcessor()` calls, so every page that renders this way passes the glossary and shortcut plugins itself (Project rule in CLAUDE.md).
- **Next step:** extract a `createHubMarkdownProcessor()` helper when another page needs one.

### I-010 Pinned skills open the catalog, not the skill
- **Type:** task
- **Raised:** 2026-05-19 · **Owner:** —
- **Detail:** `urlForPin()` in `site/src/pages/my-pins.astro` sends skill pins to `/skills/` with the comment "no per-skill detail page", but `/skills/<slug>/` exists. Tip and use-case pins already open their item.
- **Next step:** return `${base}/skills/${slug}/` for skill pins.

### I-009 OAuth App + Cloudflare Worker as an alternative to PAT paste
- **Type:** decision
- **Raised:** 2026-05-19 · **Owner:** —
- **Detail:** A sign-in flow without pasting a token was designed but not built.
- **Next step:** revisit only if users report friction with the token paste.

### I-008 Opt-in team-wide pin statistics
- **Type:** question
- **Raised:** 2026-05-19 · **Owner:** —
- **Detail:** Pins live in each user's own unlisted gist, so nothing aggregates them.
- **Next step:** the business decides whether team-wide pin stats are wanted. If they are, design an opt-in.

### I-007 Shared schema package between `site/` and `pipeline/`
- **Type:** task
- **Raised:** 2026-05-19 · **Owner:** —
- **Detail:** The skill frontmatter contract is written twice: in `site/src/content.config.ts` and in `pipeline/src/validators/skill.ts`.
- **Next step:** extract a shared package once the repo has workspace tooling.

### I-004 By-role journey slugs not decided
- **Type:** question
- **Raised:** 2026-05-19 · **Owner:** —
- **Detail:** `backend` or `backend-dev`, `data-scientist` or `data-science`, `ml-engineer` or `mle`: whichever is picked is what `/hub-onboard` and `/hub-open` will resolve once by-role journeys exist.
- **Next step:** the content owner picks the slugs when the first by-role journey is written.

### I-002 Zod 4 `z.string().url()` deprecation hints
- **Type:** task
- **Raised:** 2026-05-19 · **Owner:** —
- **Detail:** `astro check` reports four deprecation hints in `site/src/content.config.ts`. The old form still works.
- **Next step:** switch to `z.url()` the next time the schema changes.

### I-001 Moderate `npm audit` advisories in dev dependencies
- **Type:** task
- **Raised:** 2026-05-19 · **Owner:** —
- **Detail:** Five moderate advisories reach `site/` through `@astrojs/check` → `volar-service-yaml` → `yaml`, all dev-only. `npm audit --omit=dev` is clean.
- **Next step:** run `npm audit fix` when the dependency tree is next touched.

## Completed

### I-011 Skill slug collision check — closed 2026-11-23
The submission page and its code were removed, so there is nothing left to fix.

### I-016 Journey auto-link per step — done 2026-11-23
Decided: keep one first-occurrence link per journey step.

### I-028 Three Skills candidates dropped — done 2026-11-23
Decided: "Global Agent Guardrails", `/write-a-prd` and `google/skills` stay out of the catalog.

### I-022 Real terminal recording on the homepage — done 2026-05-27
The homepage plays a real Claude Code capture (`site/public/demo/claude-session.mp4`) in place of the CSS mock.

### I-003 Plugin points at the public site — done 2026-05-29
`devMode` set to `false` in `plugin/config.json`, so `/hub-open` resolves the live site.

### I-018 Site base path driven by environment for GitHub Pages — done 2026-05-26
`PUBLIC_BASE` at build time, a post-build path rewrite, and base-aware brand links.

### I-021 Day 1 terminal-demo mocks — done 2026-05-27
Removed in the Day 1 content rewrite; nothing replaces them.

### I-032 Glossary catalog page didn't auto-link cross-references — done 2026-05-25
`glossary.astro` renders each entry through `createMarkdownProcessor({ remarkPlugins })`.

### I-033 MarketingShell double-wrapped StarlightPage — done 2026-05-19
The homepage moved from `content/docs/index.mdx` to `pages/index.astro`.

### I-034 UI redesign defects (nav, hero void, duplicate H1, gaps, hidden clusters) — done 2026-05-19
Fixed in the redesign pass.

### I-035 `npm run dev` smoke test — done 2026-05-18
The site renders at localhost:4321.

### I-036 RSS triage tightening — done 2026-05-18
Source-aware prompt and the `editor_confidence` field.

### I-037 Live end-to-end RSS run — done 2026-05-18
Run `26047997638` opened a PR with 43 items.

### I-038 SCOPE.md cross-reference to the RSS request — done 2026-05-18
Added.

### I-042 Newsletter changes don't redeploy the site — done 2026-12-10
The newsletter section and its content folder were removed, and the stale `news/published/**` filter was dropped from both workflows.

### I-046 Plugin metadata still uses the old repo name and the news pillar — done 2026-12-10
Manifests, tests and docs use the repository's current address, the plugin is named `ai-hub`, the README lists the 10 commands, and the snapshot was rebuilt.

### I-045 Glossary candidate audit script throws — done 2026-12-10
The audit scans `usecases/` in place of the removed news folder.

### I-052 Glossary entry `hook` describes a hook this repo no longer has — done 2026-12-10
The `hook` glossary entry describes the doc hook this repo runs.

### I-031 ADO bridge may still revert GitHub pushes overnight — done 2026-12-10
The Azure DevOps mirror files were removed from the repo (TR-25 dropped).

### I-030 Two pipeline tests fail against the paused RSS config — done 2026-12-10
The feed tests went with the news triage (TR-20 dropped).

### I-013 Reddit OAuth app creation blocked; engagement filter dormant — done 2026-12-10
The Reddit path went with the news triage (TR-20 dropped).

### I-014 Dormant RSS pipeline still in the repo — done 2026-12-10
The news triage, its workflow, its feed list and its tests were removed; `pipeline/` holds only the skill validator.

### I-006 `site/src/lib/slug.ts` duplicates `pipeline/src/slug.ts` — done 2026-12-10
The site's unused slug helper and its drift test were removed with the pipeline's copy.

### I-055 The request registers name the bank — done 2026-12-10
The owner took this project off the request registers; the `registers/` folder was removed.

### I-057 A `/baseline` refresh brings the bank's name back into the team rule files — done 2026-12-10
The owner took this project off the team baseline; its rule files, hooks and settings were removed from the repo.

### I-041 Tests live in each workspace, not in `test_scripts/` — done 2026-12-10
The project no longer follows the team baseline, so there is no departure to confirm.

### I-054 Clean repository — done 2026-12-10
The hub was published into this repository from its current files only, starting a new history.
