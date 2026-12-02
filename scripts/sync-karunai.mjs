// One KarunAI chat screen for every app.
// The source is karunai-app/shared/karunai. Pocket Sanmarkkam keeps an exact copy in lib/karunai-shared.
//
//   node scripts/sync-karunai.mjs sync  <pocket folder>   copy the source into Pocket (run from karunai-app)
//   node scripts/sync-karunai.mjs check <source folder>   run from Pocket: fail if its copy differs from the source
//
// Pocket's "prebuild" runs the check with its own copy of this script, so Pocket can't build with a stale or
// hand-edited KarunAI. Edit KarunAI only in karunai-app/shared/karunai, then sync.
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const [mode, other] = process.argv.slice(2);
const DEST_DIR = "lib/karunai-shared";
const SRC_DIR = "shared/karunai";

function hashDir(dir) {
  const h = createHash("sha256");
  for (const f of readdirSync(dir).filter((f) => /\.(ts|tsx)$/.test(f)).sort()) {
    h.update(f + "\0" + readFileSync(join(dir, f), "utf8").replace(/\r\n/g, "\n") + "\0");
  }
  return h.digest("hex").slice(0, 16);
}

if (mode === "sync") {
  const src = resolve(SRC_DIR);
  const dest = resolve(other, DEST_DIR);
  mkdirSync(dest, { recursive: true });
  for (const f of readdirSync(src).filter((f) => /\.(ts|tsx)$/.test(f))) copyFileSync(join(src, f), join(dest, f));
  const hash = hashDir(src);
  writeFileSync(join(dest, "SOURCE.txt"), `Copied from karunai-app/shared/karunai. Do not edit here.\nhash ${hash}\n`);
  copyFileSync(resolve("scripts/sync-karunai.mjs"), resolve(other, "scripts/sync-karunai.mjs"));
  console.log(`KarunAI chat copied to ${dest} (hash ${hash})`);
} else if (mode === "check") {
  const dest = resolve(DEST_DIR);
  const stamp = readFileSync(join(dest, "SOURCE.txt"), "utf8").match(/hash (\w+)/)?.[1];
  const mine = hashDir(dest);
  if (stamp !== mine) {
    console.error(`KarunAI chat in ${DEST_DIR} was edited by hand (hash ${mine}, expected ${stamp}). Edit karunai-app/shared/karunai and sync.`);
    process.exit(1);
  }
  // When the source is on this PC (Drive), also make sure the copy is not out of date.
  const src = other ? resolve(other, SRC_DIR) : "";
  if (src && existsSync(src) && hashDir(src) !== mine) {
    console.error(`KarunAI chat is out of date: run "node scripts/sync-karunai.mjs sync <pocket>" in karunai-app.`);
    process.exit(1);
  }
  console.log(`KarunAI chat copy is in sync (hash ${mine}).`);
} else {
  console.error("Use: sync <pocket folder> | check [karunai-app folder]");
  process.exit(2);
}
