# AI Hub

A Claude Code knowledge hub for bank colleagues: *what I wish I knew a year ago*.

**Live site:** <https://556lowcodenocode.github.io/ai-hub/>

## What it does

Colleagues new to Claude Code get one place for what the AI unit learned the hard way:

- **Foundations** and a five-step **Day 1** start;
- **Use Cases:** worked examples of bank tasks, by business unit, for Mac and Windows;
- **Tips**, by topic, including **Shortcuts**: every key combo explained in a pop-up wherever it appears;
- **Skills:** vetted Claude Code skills with exact install steps, marked as built at the bank, official from Anthropic, or community;
- **Glossary:** every term defined once and explained in a pop-up wherever it appears;
- **News**, which links out to The Agent Daily;
- **My Pins:** save any item to your own GitHub account and find it again.

The same tips, skills, glossary and journeys are also available inside Claude Code through the `/hub-*` plugin (some commands are not working yet; see `Issues - Pending Items.md`).

## Who uses it

Bank colleagues starting with Claude Code, and colleagues who already use it and want tips or skills. The AI unit (556 Low Code / No Code) owns the hub and writes its content.

## Getting started

Prerequisites: Node 22 and git.

```
git clone https://github.com/556LowCodeNoCode/ai-hub.git
cd ai-hub/site
npm ci
npm run dev            # http://localhost:4321
npm test               # site tests
```

The plugin and the skill validator (`pipeline/`) are separate workspaces with their own `npm ci` and `npm test`: `cd plugin` or `cd pipeline`. Build the plugin with `npm run build`, and refresh its bundled content with `npm run build:snapshot`.

## How to use it

- **Read:** open the live site. Start at Foundations if you're new, or jump straight to Tips, Skills or Glossary.
- **Pin:** select *Sign in*, paste a GitHub token with only the `gist` scope, then use the pin buttons. Your pins live in an unlisted gist on your own account.
- **In Claude Code:** `/plugin marketplace add 556LowCodeNoCode/ai-hub`, install `ai-hub`, then type `/hub`.
- **Contribute:** add or edit a Markdown file in `glossary/`, `tips/`, `skills/`, `usecases/` or `journeys/`. Follow its authoring guide in `docs/reference/` (`authoring-tips.md`, `authoring-skills.md`, `authoring-glossary-terms.md`), run `node scripts/sync-doc-counts.mjs` and `node scripts/check-public-safe.mjs`, and open a pull request. Skill PRs are validated automatically. A merge to `main` redeploys the site.

## Repository layout

```
site/            Astro + Starlight website (the live site)
plugin/          Claude Code plugin: /hub-* commands and a content snapshot
pipeline/        skill-frontmatter validator (CI)
glossary/ tips/ skills/ usecases/ journeys/   the content, as Markdown
config/          validator allowlist
scripts/         content-count sync, glossary-candidate audit and public-safety check
.claude-plugin/  plugin marketplace manifest
.github/         deploy, skill validation, docs-drift and public-safety workflows
docs/            design docs, authoring guides, tool docs
SCOPE.md         generated content and test counts (written by scripts/sync-doc-counts.mjs)
```

## Documentation

- What the business needs (BR-xx) → [docs/design/project-functions.md](docs/design/project-functions.md)
- How it is built (TR-xx) → [docs/design/project-design.md](docs/design/project-design.md)
- Settings and secrets → [docs/design/configuration-guide.md](docs/design/configuration-guide.md)
- Open topics → [Issues - Pending Items.md](Issues%20-%20Pending%20Items.md)
