# Project functions — AI Hub

What the business has asked for, recorded as the business provided it. There was no business requirements document: the requirements below were written from the hub as built and from the owner's earlier scope notes, and wait on the business owner's confirmation (I-051).

## Business need

Bank colleagues are starting with Claude Code over the next 6–12 months. The AI unit has a head start on it. The hub hands that experience on, framed as *"what I wish I knew a year ago"*: a one-stop place for the mental models, the first-day setup, worked examples from bank work, tips, vetted skills and a shared vocabulary. Newcomers then reach confidence faster, without each one rediscovering the same lessons.

## Users and stakeholders

- **Business owner:** the AI unit (556 Low Code / No Code team).
- **Primary users:** bank colleagues new to Claude Code.
- **Secondary users:** colleagues already using Claude Code, looking for tips, skills or news.
- **Contributors:** AI-unit members who author content through pull requests.
- The hub complements the team's Onboarding guide (`556lowcodenocode.github.io/Onboarding`) and links into it rather than duplicating it.

## Scope

**In scope**

- A public website with Foundations, Day 1, Use Cases, Tips, Shortcuts, Skills, Glossary and My Pins.
- The same content inside Claude Code through `/hub-*` commands.
- Contribution through pull requests on this repo, with automatic checks.
- A link out to an external news source.

**Out of scope**

- Live chat, forums or a chatbot on the website (the Claude Code plugin plays that role).
- User-generated content hosted by the hub.
- Marketing-style branding.
- AI or semantic search running on the website.
- Bank-confidential content: the repo is public.
- An in-hub news feed (dropped, see BR-13).
- Grid views for the Tips and Skills listings.
- Pins inside Claude Code (the `/hub-*` commands don't read the pins gist).
- A deprecated-skill banner or successor field, until a skill is actually deprecated.
- Sign-in or gated content.

## How it works for the business

1. An AI-unit member writes or updates a tip, skill, glossary term, use case or journey step as a Markdown file and opens a pull request.
2. Automatic checks validate new skill entries and keep the published content counts accurate. A reviewer merges.
3. The merge republishes the website within minutes. The plugin's bundled content is refreshed when its snapshot is rebuilt.
4. Colleagues read the site in a browser, or ask for the same content inside Claude Code with `/hub-*`. Anyone with a GitHub account can pin items and find them again on My Pins.

## Business rules

- **Tone:** plainspoken and opinionated, written for a smart colleague who is new to Claude Code, with no hedging and no marketing voice.
- **Verified claims only:** a shortcut is published only once it is confirmed in Claude Code itself, and a skill only after its source repo and install command have been checked. A claim that can't be verified is left out, not caveated.
- **Every tip passes the beginner test:** what is it, when do I reach for it, what do I do next. A tip about config or syntax also shows how to ask Claude to do it.
- **Skills show where they come from:** built at the bank, official from Anthropic, or from the community.
- **Nothing bank-confidential** is stored in the hub without compliance review, because the repo and site are public.
- **The bank is never named.** Content, code and file names say "the bank".
- **Pins belong to the user:** they live on the user's own GitHub account. The hub keeps no copy and no statistics.

## Requirements

| ID | Requirement | Priority | Requests | Status |
|---|---|---|---|---|
| BR-01 | A newcomer can follow a guided start: the Foundations mental models, then a five-step Day 1 start through the Sandbox, from a homepage that sends newcomers and experienced users their separate ways. | Must | — | Done |
| BR-02 | Colleagues can follow worked examples of real bank tasks, grouped by business unit, with Mac and Windows instructions and a way to check Claude's work. | Must | — | Done |
| BR-03 | Colleagues can browse tips by topic and narrow them to beginner or advanced. | Must | — | Done |
| BR-04 | Colleagues can browse a catalog of vetted Claude Code skills, see where each comes from, and get the exact steps to install and use it. | Must | — | Done |
| BR-05 | Every glossary term is defined in one place and explained in a pop-up wherever it appears in the hub's content. | Must | — | Done |
| BR-06 | Every keyboard shortcut mentioned in the content is explained on the spot, and all shortcuts can be seen together from the site's header. | Should | — | Done |
| BR-07 | Colleagues can read every issue of the internal newsletter, newest first. | Should | — | Dropped 2026-12-10: the one issue was internal to the bank and the section went with it |
| BR-08 | A colleague with a GitHub account can pin any skill, tip, use case, glossary term or journey step and see their pins on one page. | Could | — | Done |
| BR-09 | Colleagues can search all the hub's content. | Must | — | Done |
| BR-10 | Colleagues looking for Claude Code news are sent to an external news source (The Agent Daily). | Should | — | Done |
| BR-11 | Colleagues can search and read the hub's tips, skills, glossary and journeys from inside Claude Code, set their level, get a skill's install command and open the site. | Should | — | In progress |
| BR-12 | A proposed skill entry is checked automatically before it can be merged, and the author sees exactly what to fix. | Should | — | Done |
| BR-13 | Claude Code news is collected daily from chosen feeds, triaged by AI and published in the hub after editorial review. | Should | — | Dropped 2026-06-08: replaced by the external news link (BR-10) |
| BR-14 | The content counts the hub states about itself stay accurate. | Could | — | Done |
| BR-15 | The hub's repository is mirrored to the bank's Azure DevOps. | Should | — | Dropped 2026-12-10: a public repository is not tied to internal systems |
| BR-16 | The skills catalog includes the "superpowers" skill and a skill for creating APIs, which colleagues asked for in user testing. | Should | — | Planned |
| BR-17 | The news pipeline stays in the repository, paused, so it can be switched back on by changing its configuration rather than rebuilt. | Could | — | Dropped 2026-12-10: the owner asked for the news triage to be removed completely |
| BR-18 | The repository and the site are safe to keep public: they name no bank, expose no internal system and hold no credential. The bank is only ever called "the bank". | Must | — | Done |

## Acceptance

Not provided yet. The owner's own checks so far:
- the site renders on GitHub Pages with every section reachable;
- the Day 1 journey shows all five steps;
- a signed-in user can pin an item and see it on My Pins;
- the plugin installs with one command, and the `/hub-*` commands answer.

That last check is open: I-005, I-039.
