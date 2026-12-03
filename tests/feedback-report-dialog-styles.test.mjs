import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";

const STYLE_PATH = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../public/style.css",
);

test("feedback report dialog uses light shell and dark readable text (not lab --ink)", async () => {
  const css = await readFile(STYLE_PATH, "utf8");
  assert.match(css, /#feedback-report-dialog\s*\{[^}]*background:#fffefa/s);
  assert.match(css, /#feedback-report-dialog\s*\{[^}]*color-scheme:light/s);
  assert.match(css, /#feedback-report-dialog \.privacy-body[^}]*color:#221d39/s);
  assert.match(
    css,
    /#feedback-report-dialog \.feedback-report-option[^}]*color:#342647/s,
  );
  assert.match(css, /#feedback-report-dialog \.feedback-report-option[^}]*min-height:52px/s);
  assert.doesNotMatch(
    css,
    /#feedback-report-dialog[^{]*\{[^}]*color:var\(--ink\)/s,
  );
});