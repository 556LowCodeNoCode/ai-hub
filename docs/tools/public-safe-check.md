# public-safe-check

**Short description:** fails when the repository or the built site names the bank, points at an internal host or holds something shaped like a credential.

## What it does

The hub's repository and site are public, and the bank is only ever called "the bank". This check is what keeps that true. It reads every file and reports each line that breaks one of three rules:

| Rule | Catches |
|---|---|
| Bank name | The bank's short name and its full name, in English and in Greek, in file content and in file names |
| Internal host | Azure DevOps, SharePoint, Key Vault and SQL host names, and private IP ranges |
| Credential | GitHub, Anthropic, OpenAI, AWS, Slack and Google keys, private keys, JWTs and storage account keys |

Lockfiles and binary files are skipped, so images and video are reviewed by eye before they are added.

## Usage

```
node scripts/check-public-safe.mjs            # every tracked file, and every new file git would add
node scripts/check-public-safe.mjs site/dist  # every file under a folder, such as the built site
```

| Parameter | Meaning |
|---|---|
| *(none)* | Scan the repository: tracked files plus untracked files that are not ignored |
| `<dir>` | Scan every file under that folder instead |

Output is one `file:line: [rule] text` line per finding and a total. The exit code is 0 when clean and 1 on any finding.

## Where it runs

- By hand before every commit (CLAUDE.md, Project rule 1).
- In CI: `.github/workflows/public-safe.yml` runs it on every push and pull request, first on the repository, then on the freshly built site.

## Configuration

None. The rules are in the script; the bank's names are assembled from fragments there so the script passes its own check.

## Source

`scripts/check-public-safe.mjs` (TR-27).
