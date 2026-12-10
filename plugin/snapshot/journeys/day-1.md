---
type: journey-step
title: Day 1 — first session with Claude Code
audience: beginner
topics: [onboarding, getting-started]
internal: false
authored: "2026-05-19"
last_reviewed: "2026-06-09"
external_link: null
deeper_link: null
ai_summary: A five-step walkthrough for someone who just got Claude Code access — Sandbox Connect, GitHub account, first session, CLAUDE.md, control keys. Designed to be done in about an hour.
---

You just got Claude Code. Here's the path from "I have access" to "actually productive" in about an hour. Five steps. Don't skip any.

**You don't need to write code to use this.** If your job is reading requirements, summarising documents, drafting user stories, querying data, sanity-checking artefacts — that's all text in, text out, and Claude Code reads files directly. Specs, exports, meeting notes, JIRA dumps. The Day 1 path below is the same whether you write code or not.

---

## Step 1 — Open Sandbox Connect

You don't install anything by hand. Claude Code runs in your **Sandbox**: your own cloud machine with Claude Code already on it. You reach it through one desktop app, **Sandbox Connect**, which works on both Windows and Mac.

1. Get Sandbox Connect from the [Sandbox page](https://claude-code-sandbox.azurewebsites.net/).
2. Open it and follow what it tells you. The app walks you through the setup itself.
3. When it says you're connected, you're in. That's where every command in this hub gets typed.

> **Vocabulary check — four words you'll see throughout.**
>
> - **Terminal** — the window on your computer that takes typed commands instead of clicks. Black background, blinking cursor.
> - **Shell** — the program running *inside* the terminal that interprets what you type. Bash and zsh are the common ones.
> - **CLI** — command-line interface. Any program you run by typing rather than clicking. `git` is a CLI. Claude Code is a CLI.
> - **Slash command** — a shortcut inside Claude Code. You type `/`, then a name (`/clear`, `/compact`, `/help`). Built-in actions, different from a normal prompt.
>
> One line: *Terminal is the window. Shell is the brain. CLI is anything you type instead of click. Slash command is a shortcut inside a CLI tool.*

---

## Step 2 — Get a GitHub account

**Do I need a GitHub account?** Yes — but don't worry. You don't need to "be a coder" to have one, and Claude Code does the heavy lifting from here. `gh` (the GitHub CLI) is what Claude uses under the hood every time it touches GitHub. You'll see commands like `gh pr create` or `gh repo clone` flash past in sessions — you don't have to type them. Claude proposes, you approve.

**What is GitHub and why does every team use it?** GitHub is where every line of code, every script, every Claude skill, every document a team writes lives. It's the industry standard — every software team in the world uses it for the same reasons:

- **It's the shared filing cabinet.** Every team project lives in a *repository* (a GitHub folder). Clone one to your laptop and you have the whole thing — no "can you email me the latest version?", no version-confusion, no "which folder is current?". Whoever pushes a change, everyone gets it.
- **It's how work gets reviewed.** Changes go through a *pull request* — a side-by-side diff your colleagues can comment on before it lands. The team's knowledge gets baked into the review trail.
- **It's how Claude Code knows what to work on.** Claude reads a project from a GitHub-cloned folder on your laptop. Without GitHub, there's nothing for it to read and nowhere for its work to go.
- **It's collective memory.** Every decision, every issue, every conversation about why the code looks the way it does — it's all searchable, forever. Newcomers (you, today) read the trail and catch up without bothering anyone.

**Don't be intimidated.** Signing up takes five minutes. From there, Claude Code makes GitHub feel like a quiet utility, not a wall of jargon.

**What to do:**

1. Go to [github.com](https://github.com/) and sign up. **Any email works** — work or personal, whichever you prefer. For 2FA, prefer an authenticator app over SMS. Pick a username with your real name — this is a professional account, not a hobby one.
2. Authenticate, in your Sandbox:
   ```
   gh auth login
   ```
   Pick `GitHub.com` → `HTTPS` → `Login with a web browser`. Copy the code it shows, hit return, log in in the browser. Done.

If anything in those two steps confuses you, just ask Claude: *"walk me through setting up my GitHub account."* It does this all day long.

---

## Step 3 — Start your first session

**A note before you type `claude`.** Claude operates on whatever folder you `cd` into — that folder is its playground, the only place it can read files, run commands, or make changes. **Don't run `claude` in your home directory** or anywhere generic — you'd be handing it the keys to your entire user account. Create (or pick) a dedicated folder that scopes Claude to one project at a time. That discipline is what keeps it useful and out of trouble.

### The easy path — make a new playground folder

You don't need an existing project or a GitHub repo to start. Just make a fresh folder, `cd` into it, and run Claude there:

```
mkdir ~/claude-playground
cd ~/claude-playground
claude --dangerously-skip-permissions
```

(Pick any name and any location you like — `~/projects/`, `~/work/`, `~/Documents/`, whatever fits your habits. The point is just *a folder of its own*.)

That's it. You're in. Drop a spreadsheet, a PDF, a `.txt` of meeting notes — anything — into that folder and ask Claude to read it. *"Summarise this file"*, *"what's in the third column?"*, *"draft a one-page report from this"* — all valid first prompts.

### The other path — work on an existing project from GitHub

If your team has a repo, or you want to explore an open-source one, clone it into a folder of its own first:

```
gh repo clone <org>/<repo>
cd <repo>
claude --dangerously-skip-permissions
```

Same idea, different starting content. Now Claude sees an existing codebase or document set instead of an empty room.

### About that `--dangerously-skip-permissions` flag

Yes, the flag name is alarming. It just means "don't ask permission for every single read or shell command" — you'll still review every code change before Claude applies it. Without the flag, you get prompted on every keystroke and Claude feels glacial.

> **Wait, doesn't this conflict with "always review the diff" in Tips?** No. The flag skips *permission prompts* (which mostly cover reading files and running shell commands); it does NOT skip *change reviews* (Claude still pauses on every code edit for you to accept or reject). The two pieces of advice live at different layers. For the deep version, see the [`--dangerously-skip-permissions` tip](/tips/#tip-dangerously-skip-permissions).

To resume a previous session: `claude --continue` (or `claude -c`).

### Want to share your work? Push it to GitHub

Everything above happens in a folder on your machine. That's fine forever — you don't need GitHub to *use* Claude Code.

When you do want to share, back up, or collaborate on a folder, the mechanism is GitHub. And since you ran `gh auth login` back in Step 2, **Claude can already talk to GitHub on your behalf** — you don't have to memorise the `git` and `gh` commands. Just ask:

> *"create a GitHub repo for this folder and push it"*

Claude runs the four-step plumbing (`git init` → `git add` → `git commit` → `gh repo create --source=. --push`) and the folder lands on github.com under your account.

From then on, every time you want to publish your latest changes:

> *"commit and push"*

**The two-word logic:**

- **Commit** = save a local snapshot of your changes, with a short label describing what changed. Lives on your machine only.
- **Push** = upload your accumulated commits to GitHub, where teammates can see them.

Commits are cheap; you can make ten of them before pushing once. Push when you actually want the work to leave your laptop.

---

## Step 4 — Write your `CLAUDE.md`

**The story that sells it.** Two folders, identical spreadsheet inside — say, a list of loan applications. Same one-line prompt typed in each: *"analyse this and give me a report."*

- **Without `CLAUDE.md`** — you get different reports every time you run it. Different categories, different structure, different level of detail. Every run reinvents the wheel, and each one takes a while.
- **With `CLAUDE.md`** — naming the columns, defining the statuses and risk indicators, and spelling out what "a report" should contain — re-run the same prompt and you get the same output, every time.

That's `CLAUDE.md`.

**There is no save button in Claude Code.** Each session starts fresh — what's in `CLAUDE.md` is loaded automatically; what isn't, you'd have to re-explain. (You *can* resume the previous session in a folder with `claude --continue`, but that's pick-up-where-you-left-off, not persistent memory.) `CLAUDE.md` is the **first document Claude reads** every time you start a session in a folder — make it the single source of truth for everything you don't want to re-explain.

Put project conventions there once — naming rules, tech stack, business logic, statuses, things-not-to-do — and never re-explain them again.

Two levels:

- **Global** at `~/.claude/CLAUDE.md` — applies to every project on your machine
- **Project** at `<repo-root>/CLAUDE.md` — applies to this project, overrides global

If it gets bigger, don't bloat it — reference other docs from it: scope, out-of-scope, issues, decisions, plans.

**See what one actually looks like:** the [worked CLAUDE.md example](/tips/#tip-claudemd-worked-example) tip is a real (lightly fictionalised) project-level CLAUDE.md, annotated. Read it once before you write yours.

---

## Step 5 — Learn the control keys

You'll need these in your first hour:

- **Esc** — stops Claude mid-action. If it's heading down the wrong path, press Esc. Use it freely.
- **Esc Esc** — opens the session-history scrubber so you can rewind several steps.
- **`/compact`** — summarises the conversation so far. Use when the session is long but still on-task.
- **`/clear`** — wipes the session. Use when switching to an unrelated task.
- **Showing a screenshot** — macOS: ⌘C to capture a region to the clipboard, then **control V** to paste it into Claude. Windows: save to file, drag into terminal.

The single most important key is Esc.
