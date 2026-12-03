import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";

const HTML_PATH = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../public/index.html",
);

test("guest report dialog uses elementary-friendly copy and unchanged reason values", async () => {
  const html = await readFile(HTML_PATH, "utf8");
  assert.match(html, /Tell us about Pip&rsquo;s feedback/);
  assert.match(html, /Did Pip say something that seems wrong or confusing\?/);
  assert.match(html, /What was the problem\?/);
  assert.match(html, /value="scientifically-incorrect"/);
  assert.match(html, /Pip said something that was wrong\./);
  assert.match(html, />Prepare report</);
  assert.match(html, /Your report won&rsquo;t include what you typed or said\./);
  assert.doesNotMatch(html, /metadata only/i);
  assert.doesNotMatch(html, /redacted excerpt/i);
  assert.doesNotMatch(html, /feedback-report-excerpt-consent/);
});