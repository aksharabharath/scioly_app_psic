#!/usr/bin/env node
/**
 * Read-only production smoke: guest landing and Series Circuits shell.
 * No account registration, no signed-in flows, minimal guest diagnose (local rules).
 *
 * Run: npm run test:production-guest-smoke
 */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const PROD = process.env.PIP_PRODUCTION_URL || 'https://pipscioly.vercel.app';
const P20 = 'The current is the same but less after the load.';

async function run() {
  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome' });
  } catch {
    browser = await chromium.launch();
  }
  const errors = [];
  let passed = 0;
  const fail = (name, err) => {
    console.error(`FAIL — ${name}:`, err?.message || err);
    process.exitCode = 1;
  };
  const pass = (name) => {
    passed += 1;
    console.log(`PASS — ${name}`);
  };

  try {
    const accountRes = await fetch(`${PROD}/api/account`);
    assert.equal(accountRes.status, 200);
    const account = await accountRes.json();
    assert.equal(account.registrationOpen, false);
    assert.equal(account.registrationMode, 'closed');
    pass('production GET /api/account reports registration closed');
  } catch (err) {
    fail('production GET /api/account reports registration closed', err);
  }

  try {
    const cfgRes = await fetch(`${PROD}/api/guest/config`);
    assert.equal(cfgRes.status, 200);
    const cfg = await cfgRes.json();
    assert.equal(cfg.lessonId, 'series');
    assert.equal(cfg.aiAvailable, false);
    pass('production guest config is series + aiAvailable false');
  } catch (err) {
    fail('production guest config is series + aiAvailable false', err);
  }

  try {
    const appRes = await fetch(`${PROD}/app.js`);
    assert.equal(appRes.status, 200);
    const appJs = await appRes.text();
    assert.match(appJs, /\$\{readout\(\)\} amperes/);
    assert.doesNotMatch(appJs, /Both meters read 0\.20 amperes\./);
    pass('production app.js serves dynamic readout in setSwitch fallback');
  } catch (err) {
    fail('production app.js serves dynamic readout in setSwitch fallback', err);
  }

  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

  try {
    const home = await page.goto(PROD, { waitUntil: 'domcontentloaded', timeout: 30_000 });
    assert.ok(home?.ok());
    await page.locator('[data-action="guest-circuit"]').waitFor({ state: 'visible', timeout: 15_000 });
    const createHidden = await page.evaluate(() => {
      const btn = document.querySelector('[data-action="create-account"]');
      return btn?.hidden === true || getComputedStyle(btn).display === 'none';
    });
    assert.ok(createHidden, 'Create account should be hidden when registration closed');
    pass('production landing hides Create account when closed');
  } catch (err) {
    fail('production landing hides Create account when closed', err);
  }

  try {
    await page.locator('[data-action="guest-circuit"]').click();
    await page.locator('#test-drive-dialog[open]').waitFor({ state: 'visible' });
    await page.click('#test-drive-continue');
    await page.locator('#lab:not([hidden])').waitFor({ state: 'visible', timeout: 20_000 });
    const banner = await page.locator('#test-drive-banner-text').textContent();
    assert.match(banner ?? '', /Series Circuits only/i);
    assert.ok(await page.locator('#answer').isVisible());
    pass('production guest Series Circuits lab opens');
  } catch (err) {
    fail('production guest Series Circuits lab opens', err);
  }

  try {
    const diagnoseWait = page.waitForResponse(
      (res) => res.url().includes('/api/guest/diagnose') && res.request().method() === 'POST',
      { timeout: 25_000 },
    );
    await page.fill('#answer', P20);
    await page.click('#send');
    const response = await diagnoseWait;
    assert.equal(response.status(), 200);
    const result = await response.json();
    assert.equal(result.classification, 'unclear');
    assert.equal(result.presentation?.category, 'contradictory-equal-and-less');
    assert.equal(result.source, 'local');
    assert.ok(await page.locator('#circuit-reading').isHidden());
    pass('production guest P20 contradictory predict (local diagnose)');
  } catch (err) {
    fail('production guest P20 contradictory predict (local diagnose)', err);
  }

  if (errors.length) {
    fail('production guest journey has no page errors', new Error(errors.join(' | ')));
  } else {
    pass('production guest journey has no page errors');
  }

  await ctx.close();
  await browser.close();
  console.log(`\n${passed} passed${process.exitCode ? ', failures above' : ''}`);
  if (process.exitCode) process.exit(process.exitCode);
}

run();