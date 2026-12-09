// The Office One-Liner Open - entry program
// Writes a single office one-liner to entry.txt after passing local gates.

import { writeFileSync, readFileSync, mkdirSync } from "node:fs";

const ENTRY = `My calendar says "Focus Time" from 9 to 11; my manager reads it as open office hours with extra steps.`;

const OFFICE_MARKERS = ["calendar", "manager", "meeting", "desk", "office"];

function hasSentenceEnding(text: string): boolean {
  const trimmed = text.trim();
  return trimmed.endsWith(".") || trimmed.endsWith("!") || trimmed.endsWith("?");
}

function validate(text: string): string[] {
  const problems: string[] = [];

  if (text.length < 1 || text.length > 280) {
    problems.push(`length ${text.length} outside 1-280`);
  }
  if (text.includes("\n")) {
    problems.push("must be exactly one line");
  }
  if (text.trim().length === 0) {
    problems.push("must not be empty");
  }

  const lower = text.toLowerCase();
  const hasOfficeWord = OFFICE_MARKERS.some((word) => lower.includes(word));
  if (!hasOfficeWord) {
    problems.push("missing an office marker word");
  }

  if (!hasSentenceEnding(text)) {
    problems.push("must end with sentence punctuation");
  }

  return problems;
}

function selfTest(): void {
  const badCases: Array<[string, string]> = [
    ["", "empty"],
    ["x".repeat(281), "over 280 chars"],
    ["two\nlines here.", "multi line"],
    ["A quiet walk through the park at dawn.", "no office marker"],
    ["My manager keeps booking meetings", "no ending punctuation"],
  ];

  for (const [candidate, label] of badCases) {
    const found = validate(candidate);
    if (found.length === 0) {
      throw new Error(`self-test failed: "${label}" should have been rejected`);
    }
  }

  const ownProblems = validate(ENTRY);
  if (ownProblems.length > 0) {
    throw new Error(`self-test failed: ENTRY invalid: ${ownProblems.join("; ")}`);
  }
}

function main(): void {
  selfTest();

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });

  const target = `${outDir}/entry.txt`;
  writeFileSync(target, ENTRY, "utf8");

  const readBack = readFileSync(target, "utf8");
  if (readBack !== ENTRY) {
    throw new Error("read-back mismatch: entry.txt does not match ENTRY");
  }

  const bytes = Buffer.byteLength(ENTRY, "utf8");
  console.log(ENTRY);
  console.log(`chars=${ENTRY.length} bytes=${bytes} readback=ok`);
}

main();
