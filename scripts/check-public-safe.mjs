#!/usr/bin/env node
// check-public-safe: fails when a tracked file names the bank, points at an
// internal host, or holds something shaped like a credential. See
// docs/tools/public-safe-check.md.
//
// Usage: node scripts/check-public-safe.mjs            (every tracked file)
//        node scripts/check-public-safe.mjs <dir>      (every file under <dir>, e.g. site/dist)

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// The bank's names are assembled from fragments so this file passes its own check.
const SHORT = ["n", "b", "g"].join("");
// The short name counts in capitals, capitalised, or in lower case at the start
// of a word; that leaves out look-alikes inside other identifiers ("BtnBg").
const SHORT_FORMS = [
  SHORT.toUpperCase(),
  SHORT[0].toUpperCase() + SHORT.slice(1),
  `(?<![A-Za-z])${SHORT}`,
].join("|");
const BANK_NAMES_ANY_CASE = [
  ["national", "bank"].join("\\s+"),
  ["ethn", "iki"].join(""),
  [[0x395, 0x3b8, 0x3bd, 0x3b9, 0x3ba], [0x3b5, 0x3b8, 0x3bd, 0x3b9, 0x3ba], [0x395, 0x398, 0x39d, 0x399, 0x39a]]
    .map((cps) => String.fromCodePoint(...cps))
    .join("|"),
];

const RULES = [
  { name: "bank name", re: new RegExp(`(${SHORT_FORMS})`) },
  { name: "bank name", re: new RegExp(`(${BANK_NAMES_ANY_CASE.join("|")})`, "i") },
  {
    name: "internal host",
    re: /(dev\.azure\.com\/|\.visualstudio\.com|\.sharepoint\.com|\.vault\.azure\.net|\.database\.windows\.net|\b10\.\d{1,3}\.\d{1,3}\.\d{1,3}\b|\b192\.168\.\d{1,3}\.\d{1,3}\b)/i,
  },
  {
    name: "credential",
    re: /(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|sk-ant-[A-Za-z0-9-]{20,}|sk-[A-Za-z0-9]{32,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{35}|-----BEGIN [A-Z ]*PRIVATE KEY|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.|Account\x4bey=|SharedAccess\x53ignature=)/,
  },
];

// Placeholders that only look like credentials.
const PLACEHOLDER = /gh[pousr]_x{30,}/g;

const BINARY = /\.(png|jpe?g|gif|webp|ico|mp4|woff2?|ttf|pdf|zip|pagefind|pf_[a-z]+)$/i;
const SKIP_FILES = new Set(["package-lock.json"]);

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    if (statSync(abs).isDirectory()) out.push(...walk(abs));
    else out.push(abs);
  }
  return out;
}

function listFiles() {
  const target = process.argv[2];
  if (target) return walk(resolve(process.cwd(), target));
  const raw = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  // A file deleted in the working tree is still listed by git until committed.
  return raw.split("\0").filter(Boolean).map((f) => join(repoRoot, f)).filter((f) => existsSync(f));
}

const findings = [];
for (const abs of listFiles()) {
  const rel = abs.startsWith(repoRoot) ? abs.slice(repoRoot.length + 1) : abs;
  const base = rel.split("/").pop();

  if (new RegExp(SHORT, "i").test(rel)) {
    findings.push({ rel, line: 0, rule: "bank name in file name", text: rel });
  }
  if (BINARY.test(base) || SKIP_FILES.has(base)) continue;

  const content = readFileSync(abs, "utf8");
  if (content.includes("\u0000")) continue;

  content.split("\n").forEach((raw, i) => {
    const line = raw.replace(PLACEHOLDER, "");
    for (const rule of RULES) {
      const m = rule.re.exec(line);
      if (m) {
        const start = Math.max(0, m.index - 40);
        findings.push({ rel, line: i + 1, rule: rule.name, text: line.slice(start, m.index + 60).trim() });
      }
    }
  });
}

if (findings.length === 0) {
  console.log("check-public-safe: clean");
  process.exit(0);
}

for (const f of findings) console.log(`${f.rel}:${f.line}: [${f.rule}] ${f.text}`);
console.log(`\ncheck-public-safe: ${findings.length} finding(s) in ${new Set(findings.map((f) => f.rel)).size} file(s)`);
process.exit(1);
