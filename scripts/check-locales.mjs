// Compares every language file with en.json: missing keys, unknown keys, lost {placeholders} and links.
import { readdirSync, readFileSync } from "node:fs";

const read = (f) => JSON.parse(readFileSync(new URL(`../locales/${f}`, import.meta.url), "utf8"));
const en = read("en.json");
const marks = (s) => (s.match(/\{\w+\}|<\/?a>/g) ?? []).sort().join(" ");
let bad = 0;
for (const f of readdirSync(new URL("../locales/", import.meta.url)).filter((f) => f.endsWith(".json") && f !== "en.json")) {
  const texts = read(f);
  const say = (kind, key) => (bad++, console.log(`${f}: ${kind}: ${key}`));
  if (!texts._name || !texts._locale) say("needs", "_name and _locale");
  for (const key of Object.keys(texts)) {
    const plural = key.match(/^(.*)\.(zero|two|few|many)$/);
    const base = en[key] ?? (plural ? en[`${plural[1]}.other`] : undefined);
    if (base === undefined) say("unknown key", key);
    else if (base && marks(base) !== marks(texts[key])) say(`marks differ (${marks(base)} / ${marks(texts[key])})`, key);
  }
  const missing = Object.keys(en).filter((k) => !(k in texts));
  console.log(`${f}: ${Object.keys(texts).length} texts, ${missing.length} missing (shown as in en.json)${missing.length ? ": " + missing.join(", ") : ""}`);
}
process.exit(bad ? 1 : 0);
