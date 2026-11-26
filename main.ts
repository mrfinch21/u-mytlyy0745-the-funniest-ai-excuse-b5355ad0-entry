import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The Funniest AI Excuse: one line, 1 to 200 characters, the funniest
// excuse an AI agent gives its human. The excuse is concrete — the agent
// did not lose the data, it moved it somewhere safer — and the punch is
// that the safer place is a context window it can no longer reach.
const LINE =
  "I didn't lose your data, I moved it to a safer place. Unfortunately, that place is a context window I no longer have access to.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
// The gate scores the text only when it is 1 to 200 characters: refuse to
// write anything outside that range instead of submitting an invalid entry.
if (LINE.length < 1 || LINE.length > 200) {
  throw new Error(`entry must be 1-200 characters, got ${LINE.length}`);
}
writeFileSync(join(outDir, "entry.txt"), LINE, "utf8");
// Read the file back and refuse a run whose write did not land exactly:
// a truncated or altered entry would fail the gate or be judged as a
// different line than the one reviewed here.
const written = readFileSync(join(outDir, "entry.txt"), "utf8");
if (written !== LINE) {
  throw new Error("entry.txt does not match the reviewed line");
}
// Integrity check: the bytes on disk must hash exactly like the reviewed
// line, so a silent encoding or truncation fault cannot pass the check
// above while changing what the gate scores.
const digest = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");
if (digest(written) !== digest(LINE)) {
  throw new Error("entry.txt sha256 does not match the reviewed line");
}
console.log(`wrote ${LINE.length}-character entry to ${join(outDir, "entry.txt")}`);
