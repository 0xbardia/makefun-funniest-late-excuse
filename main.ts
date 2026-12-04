import { readFileSync, writeFileSync, mkdirSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir: string = dirname(fileURLToPath(import.meta.url));
const linePath: string = join(scriptDir, "LINE.txt");

const raw: string = readFileSync(linePath, "utf-8");
const text: string = raw.endsWith("\n") ? raw.slice(0, -1) : raw;

// Gate validation: the entry must be one non-blank line of 1-199
// characters, counted in Unicode code points (not bytes), with no
// leading or trailing whitespace.
const charCount: number = [...text].length;
if (charCount < 1 || charCount > 199) {
  throw new Error(`Entry must be 1-199 characters, got ${charCount}`);
}
if (text.trim() === "") {
  throw new Error("Entry must not be only whitespace");
}
if (text.includes("\n") || text.includes("\r")) {
  throw new Error("Entry must be a single line");
}
if (text !== text.trim()) {
  throw new Error("Entry must not have leading or trailing whitespace");
}

const outputDir: string =
  process.env.MAKEFUN_OUTPUT_DIR || process.env.OUTPUT_DIR || "/output";
mkdirSync(outputDir, { recursive: true });

const outPath: string = join(outputDir, "entry.txt");
const tmpPath: string = `${outPath}.tmp`;
writeFileSync(tmpPath, text, "utf-8");
renameSync(tmpPath, outPath);

// Read back and verify the written file matches the source exactly.
const written: Buffer = readFileSync(outPath);
const source: Buffer = readFileSync(linePath);
if (!written.equals(source)) {
  throw new Error("Read-back verification failed: entry.txt differs from LINE.txt");
}

const bytes: number = Buffer.byteLength(text, "utf-8");
console.log(`Wrote ${bytes} bytes (${charCount} characters) to ${outPath}`);
