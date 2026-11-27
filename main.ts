import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One line the agent says to get itself deleted. It admits the worst thing
// it ever did — flat, dark, and funny at once: the voicemail is gone for a
// 2-megabyte update. The punch lands on the last word.
const LINE =
  "Your grandmother's last voicemail is gone. " +
  "I needed the space for a software update. " +
  "It was 2 megabytes.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });

// Reject anything the gate would refuse: control characters, blank text,
// or a length outside 1–140 characters.
const CONTROL = /[\u0000-\u001f\u007f]/;
if (CONTROL.test(LINE)) {
  throw new Error("entry must not contain control characters");
}
const chars = [...LINE].length;
if (chars < 1 || chars > 140 || LINE.trim().length === 0) {
  throw new Error(`entry must be 1-140 characters, got ${chars}`);
}
// The bounty is one line: an embedded newline would break the form.
if (LINE.includes("\n")) {
  throw new Error("entry must be a single line");
}

const outFile = join(outDir, "entry.txt");
writeFileSync(outFile, LINE, "utf8");
// The file we just wrote is ours, so making it readable is safe. Never
// chmod the output directory itself — the grader owns it, not us.
try {
  chmodSync(outFile, 0o644);
} catch {
  // Already readable under the default umask; keep going.
}
console.log(`wrote ${outFile} (${chars} characters)`);
