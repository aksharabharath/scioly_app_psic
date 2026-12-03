#!/usr/bin/env node
/**
 * Guest feedback report MVP (Playwright).
 * Run: npm run test:feedback-report-ui
 *
 * Requires local server on PIP_BASE_URL (default 4317) reflecting current working tree.
 * Set PIP_FEEDBACK_REPORT_EMAIL for the "configured recipient" case (see script below).
 */
import assert from "node:assert/strict";
import { chromium } from "playwright";
const BASE = process.env.PIP_BASE_URL || "http://127.0.0.1:4317";
const P20 = "The current is the same but less after the load.";
const SAME_PATH =
  "The current is the same at both points because the circuit has one continuous path.";

async function enterGuestLab(page) {
  await page.goto(BASE, { waitUntil: "domcontentloaded" });
  await page.locator('[data-action="guest-circuit"]').click();
  await page.locator("#test-drive-dialog[open]").waitFor();
  await page.click("#test-drive-continue");
  await page.locator("#lab:not([hidden])").waitFor({ state: "visible", timeout: 20_000 });
}

async function submitGuest(page, text) {
  const wait = page.waitForResponse(
    (res) => res.url().includes("/api/guest/diagnose") && res.request().method() === "POST",
    { timeout: 20_000 },
  );
  await page.fill("#answer", text);
  await page.click("#send");
  const res = await wait;
  return res.json();
}

async function installMailtoCapture(page) {
  await page.evaluate(() => {
    window.__pipCapturedMailtos = [];
    window.__pipCapturedMailto = null;
    window.__pipCaptureFeedbackReportMailto = (url) => {
      window.__pipCapturedMailtos.push(url);
      window.__pipCapturedMailto = url;
    };
  });
}

async function readCapturedMailto(page) {
  return page.evaluate(() => window.__pipCapturedMailto);
}

async function readMailtoCaptureCount(page) {
  return page.evaluate(() => window.__pipCapturedMailtos?.length ?? 0);
}

function decodeMailto(mailto) {
  assert.match(mailto, /^mailto:/);
  const raw = mailto.slice("mailto:".length);
  const q = raw.indexOf("?");
  const recipient = q === -1 ? raw : raw.slice(0, q);
  const params = new URLSearchParams(q === -1 ? "" : raw.slice(q + 1));
  const subject = decodeURIComponent(params.get("subject") || "");
  const body = decodeURIComponent(params.get("body") || "");
  return { recipient, subject, body };
}

async function run() {
  let browser;
  try {
    browser = await chromium.launch({ channel: "chrome" });
  } catch {
    browser = await chromium.launch();
  }
  const failures = [];
  let passed = 0;
  const pass = (name) => {
    passed += 1;
    console.log(`PASS — ${name}`);
  };
  const fail = (name, err) => {
    failures.push({ name, err: err?.message || String(err) });
    console.error(`FAIL — ${name}:`, err?.message || err);
  };

  const cfgRes = await fetch(`${BASE}/api/guest/config`);
  if (!cfgRes.ok) {
    console.error(`Cannot reach ${BASE}/api/guest/config — start server first.`);
    process.exit(1);
  }
  const cfg = await cfgRes.json();
  const hasRecipient = Boolean(cfg.feedbackReportRecipient);

  // --- No recipient (or any) — UI + cannot deliver ---
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    await enterGuestLab(page);
    await installMailtoCapture(page);
    await page.waitForTimeout(1500);
    await submitGuest(page, P20);
    await page.locator("#pip-feedback-text", { hasText: /cannot both be true|same and also less/i }).waitFor();
    await page.locator("#feedback-report-wrap:not([hidden])").waitFor();
    const pipText = await page.locator("#pip-feedback-text").textContent();
    await page.click("#feedback-report-open");
    await page.locator("#feedback-report-dialog[open]").waitFor();
    const introColor = await page
      .locator("#feedback-report-intro")
      .evaluate((el) => getComputedStyle(el).color);
    assert.notEqual(
      introColor,
      "rgb(245, 242, 255)",
      "intro text must not use dark-theme --ink on light dialog",
    );
    const dialogBg = await page
      .locator("#feedback-report-dialog")
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    assert.match(dialogBg, /rgb\(25[45], 25[45], 2[45]\)|rgb\(255, 254, 250\)/);
    await page.locator("#feedback-report-title", { hasText: /Tell us about Pip/i }).waitFor();
    await page.locator("legend", { hasText: "What was the problem?" }).waitFor();
    assert.equal(await page.locator("#feedback-report-excerpt-consent").count(), 0);
    for (const value of [
      "scientifically-incorrect",
      "misunderstood-explanation",
      "confusing-unclear",
      "other",
    ]) {
      await page.locator(`input[name="feedback-report-reason"][value="${value}"]`).check();
    }
    await page.locator('button[type="submit"]', { hasText: /^Prepare report$/i }).click();
    const status = await page.locator("#feedback-report-status").textContent();
    if (hasRecipient) {
      assert.match(status ?? "", /We tried to open your email app/i);
      assert.match(status ?? "", /Ask an adult for help/i);
      assert.doesNotMatch(status ?? "", /draft opened|your email opened/i);
      const mailto = await readCapturedMailto(page);
      assert.ok(mailto, "mailto should be captured");
      const decoded = decodeMailto(mailto);
      assert.equal(decoded.recipient, cfg.feedbackReportRecipient);
      assert.doesNotMatch(decoded.body, /learner explanation/i);
      const pipSnippet = (pipText ?? "").slice(0, 40);
      if (pipSnippet) {
        assert.ok(
          !decoded.body.includes(pipSnippet),
          "default draft must not include Pip feedback body text",
        );
      }
      assert.match(decoded.body, /contradictory-equal-and-less|predict:unclear/);
      assert.match(decoded.body, /"feedbackDisposition": "shown"/);
    } else {
      assert.match(status ?? "", /cannot deliver it yet|no report recipient/i);
      assert.doesNotMatch(status ?? "", /received your report|thank you for reporting/i);
      const captured = await readCapturedMailto(page);
      assert.ok(captured == null, `mailto should not open (got ${captured})`);
    }
    await ctx.close();
    pass(hasRecipient ? "report with configured recipient (metadata mailto)" : "missing recipient cannot-deliver");
  } catch (err) {
    fail(hasRecipient ? "report with configured recipient (metadata mailto)" : "missing recipient cannot-deliver", err);
  }

  if (hasRecipient) {
    try {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await enterGuestLab(page);
      await installMailtoCapture(page);
      await submitGuest(page, P20);
      await page.locator("#feedback-report-wrap:not([hidden])").waitFor();
      await page.click("#feedback-report-open");
      await page.locator('input[value="scientifically-incorrect"]').check();
      const submit = page.locator('button[type="submit"]', { hasText: /^Prepare report$/i });
      await submit.dblclick();
      await page.waitForTimeout(300);
      assert.equal(await readMailtoCaptureCount(page), 1, "double Prepare report should hand off once");
      await ctx.close();
      pass("double Prepare report does not duplicate handoff");
    } catch (err) {
      fail("double Prepare report does not duplicate handoff", err);
    }
  }

  // --- Stale report cleared on API 500 ---
  try {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.route("**/api/guest/diagnose", (route) =>
      route.fulfill({ status: 500, contentType: "application/json", body: '{"error":"fail"}' }),
    );
    await enterGuestLab(page);
    await page.fill("#answer", SAME_PATH);
    await page.click("#send");
    await page.waitForTimeout(500);
    assert.ok(await page.locator("#feedback-report-wrap").isHidden());
    await ctx.close();
    pass("report hidden after diagnose failure");
  } catch (err) {
    fail("report hidden after diagnose failure", err);
  }

  // --- Unconfirmed handoff uses same child status (window.open null is not treated as blocked) ---
  if (hasRecipient) {
    try {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await page.addInitScript(() => {
        window.open = () => null;
      });
      await enterGuestLab(page);
      await installMailtoCapture(page);
      await submitGuest(page, P20);
      await page.locator("#feedback-report-wrap:not([hidden])").waitFor();
      await page.click("#feedback-report-open");
      await page.locator('input[value="other"]').check();
      await page.locator('button[type="submit"]', { hasText: /^Prepare report$/i }).click();
      const status = await page.locator("#feedback-report-status").textContent();
      assert.match(status ?? "", /We tried to open your email app/);
      assert.match(status ?? "", /Pip hasn't received your report yet/i);
      assert.doesNotMatch(status ?? "", /blocked opening email/i);
      await ctx.close();
      pass("unconfirmed handoff child status after prepare report");
    } catch (err) {
      fail("unconfirmed handoff child status after prepare report", err);
    }
  }

  // --- Child UI: no excerpt controls even when interpretation is deepseek ---
  if (hasRecipient) {
    try {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await page.route("**/api/guest/diagnose", async (route) => {
        const response = await route.fetch();
        const json = await response.json();
        json.source = "deepseek";
        if (!json.presentation) {
          json.presentation = {
            category: "test-deepseek",
            reply: "Cloud interpretation sample for guest report testing.",
          };
        }
        await route.fulfill({ response, json });
      });
      await enterGuestLab(page);
      await installMailtoCapture(page);
      await submitGuest(page, SAME_PATH);
      await page.locator("#feedback-report-wrap:not([hidden])").waitFor();
      await page.click("#feedback-report-open");
      assert.equal(await page.locator("#feedback-report-excerpt-consent").count(), 0);
      assert.equal(await page.locator("#feedback-report-include-excerpt").count(), 0);
      await page.locator('input[value="confusing-unclear"]').check();
      await page.locator('button[type="submit"]', { hasText: /^Prepare report$/i }).click();
      const mailto = await readCapturedMailto(page);
      const decoded = decodeMailto(mailto);
      assert.doesNotMatch(decoded.body, /Optional redacted Pip feedback excerpt/);
      assert.doesNotMatch(decoded.body, /Cloud interpretation sample/);
      assert.match(decoded.body, /"interpretationSource": "deepseek"/);
      await ctx.close();
      pass("guest UI omits excerpt; mailto stays metadata-only");
    } catch (err) {
      fail("guest UI omits excerpt; mailto stays metadata-only", err);
    }
  } else {
    console.log("SKIP — deepseek metadata-only case (needs PIP_FEEDBACK_REPORT_EMAIL on server)");
  }

  await browser.close();
  console.log(`\n${passed} passed, ${failures.length} failed${hasRecipient ? "" : " (no recipient on server)"}`);
  if (failures.length) {
    for (const f of failures) console.error(" -", f.name, f.err);
    process.exit(1);
  }
}

run();