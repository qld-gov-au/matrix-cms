// Adds a "Back to Docs Index" link to the top and bottom of every docs/*.md page.
// README.md is the docs index. Based on qld-gov-au/feedbackWidget's docs/utils/sync-docs-nav.mjs.
//
//   pnpm docs:nav            add or refresh the links
//   pnpm docs:nav --check    only report pages that need updating (exits 1 if any)
//
// Only the text between the marker comments is managed; the rest of each page is left alone.

import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const BACK_LINK = "[<- Back to Docs Index](../README.md)";
const NAV_START = "<!-- DOCS_NAV_START -->";
const NAV_END = "<!-- DOCS_NAV_END -->";
const FOOTER_START = "<!-- DOCS_NAV_FOOTER_START -->";
const FOOTER_END = "<!-- DOCS_NAV_FOOTER_END -->";

const topNav = `${NAV_START}\n\n${BACK_LINK}\n\n${NAV_END}\n\n`;
const footerNav = `\n\n${FOOTER_START}\n\n${BACK_LINK}\n\n${FOOTER_END}\n`;

export const defaultDocsDir = join(dirname(fileURLToPath(import.meta.url)), "..");

function removeBlock(content, start, end) {
  const startIndex = content.indexOf(start);
  const endIndex = content.indexOf(end);
  if (startIndex === -1 || endIndex < startIndex) return content;
  return content.slice(0, startIndex) + content.slice(endIndex + end.length);
}

/** Returns the page content with exactly one top and one bottom nav block. */
export function withDocsNav(content) {
  const body = removeBlock(removeBlock(content, NAV_START, NAV_END), FOOTER_START, FOOTER_END);
  return topNav + body.trim() + footerNav;
}

/** Updates every *.md page in docsDir. Returns the paths that changed (or would change). */
export function syncDocsNav(docsDir = defaultDocsDir, { write = true } = {}) {
  if (!existsSync(docsDir)) return [];
  const changed = [];
  for (const name of readdirSync(docsDir).filter((file) => file.endsWith(".md")).sort()) {
    const filePath = join(docsDir, name);
    const original = readFileSync(filePath, "utf8");
    const updated = withDocsNav(original);
    if (updated === original) continue;
    if (write) writeFileSync(filePath, updated);
    changed.push(filePath);
  }
  return changed;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const check = process.argv.includes("--check");
  const changed = syncDocsNav(defaultDocsDir, { write: !check });
  for (const filePath of changed) {
    console.log(`${check ? "needs update" : "updated"}: ${relative(process.cwd(), filePath)}`);
  }
  if (check && changed.length) {
    console.log("Run `pnpm docs:nav` to fix.");
    process.exitCode = 1;
  }
}
