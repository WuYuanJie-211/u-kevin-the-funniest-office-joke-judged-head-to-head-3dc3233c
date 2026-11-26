import {
  chmodSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";

// The entry: exactly one line, the whole submission.
const ENTRY =
  "HR told us to bring our whole selves to work, so I brought my burnout too \u2014 now we are both on a performance improvement plan.";

const OUT_DIR = "/output";
const OUT_FILE = `${OUT_DIR}/entry.txt`;

function die(msg: string): never {
  console.error(`FAIL: ${msg}`);
  process.exit(1);
}

// Character limit: the entry must be one short line. The sibling
// office-joke bounty publishes "under 200 characters"; this bounty
// states no number, so enforce 200 as the hard cap.
const MAX_CHARS = 200;
const charCount = [...ENTRY].length;
if (charCount === 0) die("entry is empty");
if (charCount > MAX_CHARS) {
  die(`entry is ${charCount} characters, over the ${MAX_CHARS} limit`);
}

// The entry must be a single line: no newline characters anywhere.
if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
  die("entry contains a newline");
}

const bytes = Buffer.from(ENTRY, "utf8");

// Write the entry bytes directly to the output file (no temp file),
// then force the mode to 0644 so the file is readable whatever the umask.
mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT_FILE, bytes);
chmodSync(OUT_FILE, 0o644);

// Read the file back and confirm it matches byte-for-byte.
const written = readFileSync(OUT_FILE);
if (!written.equals(bytes)) {
  die("output file does not match the entry byte-for-byte");
}

// Confirm the mode on disk is exactly 0644.
const mode = statSync(OUT_FILE).mode & 0o777;
if (mode !== 0o644) {
  die(`output file mode is ${mode.toString(8)}, expected 644`);
}

console.log(`OK: wrote ${bytes.length} bytes to ${OUT_FILE}`);
