# Configuration guide — AI Hub

Every setting the hub reads, where it comes from and how to get it. Nothing in the hub needs a secret. There are no fallback values: a missing required setting stops the run with an error that names it.

## Where settings come from

| Source | Used by | Precedence |
|---|---|---|
| Workflow `env:` | `deploy-pages.yml` (`PUBLIC_BASE`) | Only source. |
| Committed JSON | `plugin/config.json`, `config/maintainers.json` | Only source. Every key is required. |
| Runtime environment | `CLAUDE_PLUGIN_ROOT`, `CLAUDE_PLUGIN_DATA` (set by Claude Code), `HUB_OPEN_SKIP` | — |

## Site

| Setting | Purpose | Value and default |
|---|---|---|
| `PUBLIC_BASE` | Base path the site is served under. `astro.config.mjs` reads it as `base`, and `rewrite-base-paths.mjs` prefixes routes with it. | `/ai-hub`, set in `deploy-pages.yml`. Unset locally, which serves at `/`. |

Each user pastes their own GitHub PAT with only the `gist` scope (`github.com/settings/tokens/new?scopes=gist`). It stays in their browser. GitHub tokens can expire: when GitHub rejects one, the site signs the user out and asks them to sign in again.

One-time repo setup: `Settings → Pages → Source: GitHub Actions`.

## Plugin (`plugin/config.json`)

| Key | Purpose | Value |
|---|---|---|
| `productionUrl` | Site `/hub-open` opens | `https://556lowcodenocode.github.io/ai-hub` |
| `devUrl` | Local site, probed first when `devMode` is on | `http://localhost:4321` |
| `devMode` | `true` opens `devUrl` after a 2 s probe | `false` (a test pins it) |
| `search.weights` | Ranking weights for `/hub-search` | title 5, topics 3, body 1 |
| `search.snippetLength` | Characters per result snippet | 200 |
| `snapshotPath` | Bundled snapshot | `./snapshot` |
| `refreshCachePath` | Where `/hub-refresh` clones | `~/.cache/ai-hub/snapshot` |
| `repoUrl` | Repo `/hub-refresh` clones | `https://github.com/556LowCodeNoCode/ai-hub.git` |

`HUB_OPEN_SKIP=1` makes `/hub-open` print the URL instead of opening a browser.

## Skill validator (`config/maintainers.json`)

| Key | Purpose |
|---|---|
| `schema_version` | File format version |
| `team_aliases` | Maintainer handles accepted besides `@<github-handle>` |

A missing or malformed file raises `ConfigNotFoundError`.
