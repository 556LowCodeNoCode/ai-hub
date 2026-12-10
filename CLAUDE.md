# Project: AI Hub

A public Claude Code knowledge hub for bank colleagues: an Astro site on GitHub Pages and a `/hub-*` plugin, both built from the Markdown content in this repo. Running it: README.md.

## Sources of truth

- README.md · BR-xx → `docs/design/project-functions.md` · TR-xx → `docs/design/project-design.md` · settings → `docs/design/configuration-guide.md` · status and open topics → `Issues - Pending Items.md`

## Running and testing

`cd site && npm run dev` (port 4321) · tests: `npm test` in `site/`, `plugin/`, `pipeline/` · after content changes: `node scripts/sync-doc-counts.mjs`

## Ports

Site dev server: 4321 (fallback 4322–4329).

## Tools

- `skill-validator`: checks skill frontmatter on PRs → `docs/tools/skill-validator.md`
- `check-public-safe`: fails when a file or the built site names the bank, an internal host or a credential → `docs/tools/public-safe-check.md`

## Project rules

1. The repo and site are public: nothing bank-confidential without compliance review, and the bank is never named (say "the bank"). Run `node scripts/check-public-safe.mjs` before every commit → TR-27.
2. Adding or removing content means running `node scripts/sync-doc-counts.mjs`; CI fails on stale counts. This block is generated:
<!-- AUTO:counts -->
| Pillar | Files |
|---|---|
| Glossary | 54 |
| Tips | 46 |
| Skills | 13 |
| Use Cases | 15 |
| Journeys | 2 |
<!-- /AUTO:counts -->
3. Content tone: plainspoken, opinionated, no hedging or marketing voice → functions doc, Business rules.
4. Tips pass the beginner test and show how to ask Claude to do it → `docs/reference/authoring-tips.md`.
5. Publish only verified claims: a shortcut must exist in the Claude Code binary, a skill must be checked upstream → TR-03, TR-07.
6. Shortcuts: no `/shortcuts/` page and no link out of the popover → TR-07.
7. Starlight CSS is unlayered: use `!important` on properties that must win, and avoid `.section`/`.wrap` → `docs/reference/starlight-cascade-gotcha.md`.
8. Pages using `createMarkdownProcessor()` pass the glossary plugin, then the shortcut plugin → TR-06.
9. The glossary linker matches slug and aliases, never the title: give hyphenated slugs a spaced alias → TR-06.
10. Every skill `origin` needs its group in `skills.astro`, or its entries vanish → TR-03.
11. Use-case per-OS CSS must sit inside `:global()` → TR-08.
