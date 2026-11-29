// news-image-20261129 — entrypoint.
//
// The artwork lives in entry.png next to this file (drawn by render.cjs,
// an HTML/CSS/SVG broadsheet of Sunday 29 November 2026, screenshotted at
// 1024x1024). Running this program delivers that PNG to the output
// directory the harness points at, byte for byte.
//
// Before anything is written, the source is checked to be a real PNG of
// exactly 1024x1024 and at most 1 MiB — the competition's limits. After
// the copy, the delivered file's SHA-256 is compared against the source
// digest, so a truncated or altered write fails loudly instead of
// shipping a broken front page.

import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;
const MAX_BYTES = 1_048_576; // 1 MiB, the competition ceiling
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

function checkPng(bytes: Buffer): void {
  if (bytes.length > MAX_BYTES) {
    fail(`entry.png is ${bytes.length} bytes, over the ${MAX_BYTES}-byte limit`);
  }
  if (bytes.length < 24 || !bytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
    fail("entry.png does not start with a PNG signature");
  }
  // IHDR is the first chunk: width and height are big-endian uint32s at
  // byte offsets 16 and 20.
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
    fail(`entry.png is ${width}x${height}, expected ${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}`);
  }
}

function digest(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const dest = join(outDir, "entry.png");

const original = readFileSync(source);
checkPng(original);
const wanted = digest(original);

mkdirSync(outDir, { recursive: true });
copyFileSync(source, dest);

const delivered = readFileSync(dest);
if (digest(delivered) !== wanted) {
  fail("delivered file's SHA-256 does not match the source — copy went wrong");
}
console.log(`entry.png -> ${dest} (${delivered.length} bytes, sha256 ${wanted})`);
