#!/usr/bin/env node
/**
 * Blocks a push (or commit) that would publish a secret.
 *
 * Scans every file git would include, tracked or new and not ignored, for API keys,
 * tokens and private keys, and refuses real .env files. Runs from the pre-push hook
 * in .githooks/ and with `npm run check:secrets`. CI runs gitleaks as a second check.
 *
 * A false positive can be silenced by adding `secret-scan:allow` to that line.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";

const patterns = [
  ["Resend API key", /\bre_[A-Za-z0-9_]{20,}/],
  ["Private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["AWS access key", /\b(AKIA|ASIA)[A-Z0-9]{16}\b/],
  ["GitHub token", /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36}\b|\bgithub_pat_[A-Za-z0-9_]{50,}/],
  ["Stripe secret key", /\b(sk|rk)_(live|test)_[A-Za-z0-9]{20,}/],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["Slack token", /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ["OpenAI / Anthropic key", /\bsk-(ant-|proj-)?[A-Za-z0-9_-]{32,}/],
  ["Vercel token", /\bvercel_[A-Za-z0-9]{24,}/],
  ["Password in a URL", /[a-z]+:\/\/[^\s:/@]+:[^\s:/@]{6,}@/i],
  ["Secret assigned in code", /\b(api[_-]?key|secret|token|password)\b\s*[:=]\s*["'][^"'\s]{16,}["']/i],
];

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).split("\0").filter(Boolean);
const files = [...new Set([...git("ls-files", "-z"), ...git("ls-files", "-z", "--others", "--exclude-standard")])];

const problems = [];
for (const file of files) {
  const name = file.split("/").pop();
  if (/^\.env(\..+)?$/.test(name) && name !== ".env.example") {
    problems.push(`${file}: environment file (keep it out of git; it is meant for local secrets)`);
    continue;
  }
  if (file === "package-lock.json" || file.startsWith("scripts/check-secrets")) continue;

  let text;
  try {
    if (statSync(file).size > 1_000_000) continue;
    text = readFileSync(file, "utf8");
  } catch {
    continue; // deleted or unreadable
  }
  if (text.includes("\0")) continue; // binary

  text.split(/\r?\n/).forEach((line, i) => {
    if (line.includes("secret-scan:allow")) return;
    for (const [label, re] of patterns) {
      if (re.test(line)) problems.push(`${file}:${i + 1}: possible ${label}`);
    }
  });
}

if (problems.length) {
  console.error("\n✖ Secret scan found something that should not be published:\n");
  for (const p of problems) console.error("  " + p);
  console.error("\nMove the value to .env.local (git ignores it) and read it with process.env.\n");
  process.exit(1);
}
console.log(`✓ Secret scan passed (${files.length} files checked).`);
