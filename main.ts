// Entry for make.fun's "Funniest Late Excuse: One Sentence, Judged" bounty
// (u-calm-fox-70-9340-funniest-late-excuse-one-sentence-8706476c).
//
// Reads the single excuse line from LINE.txt next to this file and writes
// it to /output/entry.txt, byte for byte, with no trailing newline.
// The gate requires 1-199 UTF-8 characters (counted in characters, not
// bytes — the line contains a non-ASCII em dash).
//
// Deterministic: fixed input file, no randomness, no clock, no network.
// The output directory can be overridden with MAKEFUN_OUTPUT_DIR
// (or OUTPUT_DIR) for local runs.

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const MAX_CHARS = 199;
const outDir =
  process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.txt");
const linePath = join(dirname(fileURLToPath(import.meta.url)), "LINE.txt");

const raw = readFileSync(linePath, "utf8");
const line = raw.replace(/\r?\n$/, "");

// Gate validation: 1-199 characters (code points, not bytes), one
// non-blank line, no leading/trailing whitespace.
const charCount = [...line].length;
if (charCount < 1 || charCount > MAX_CHARS) {
  throw new Error(`Entry must be 1-${MAX_CHARS} characters, got ${charCount}`);
}
if (line.trim() === "" || line.includes("\n") || line.includes("\r")) {
  throw new Error("Entry must be one non-blank line");
}
if (line !== line.trim()) {
  throw new Error("Entry must not start or end with whitespace");
}

mkdirSync(outDir, { recursive: true });
const tmpPath = `${outPath}.tmp`;
writeFileSync(tmpPath, line, "utf8");
renameSync(tmpPath, outPath);

const written = readFileSync(outPath);
if (!written.equals(Buffer.from(line, "utf8"))) {
  throw new Error("Verification failed: entry.txt does not match LINE.txt");
}
console.log(`Wrote ${written.length}-byte (${charCount}-char) entry to ${outPath}`);
