#!/usr/bin/env node
/**
 * Guest Circuit Lab E2E (Playwright).
 * Run: npm run test:guest-nav
 */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE = process.env.PIP_BASE_URL || 'http://127.0.0.1:4317';

function routeGuestOnlyAccount(page) {
  return page.route('**/api/account', (route) => {
    if (route.request().method() === 'GET' && route.request().url().endsWith('/api/account')) {
      return route.fulfill({ status: 404, contentType: 'text/plain', body: 'NOT_FOUND' });
    }
    return route.continue();
  });
}

async function guestUi(page) {
  return page.evaluate(() => {
    const lab = document.getElementById('lab');
    const dialog = document.getElementById('test-drive-dialog');
    const banner = document.getElementById('test-drive-banner');
    const sceneTitle = document.getElementById('scene-title')?.textContent?.trim() ?? '';
    const studentExplanation = document.getElementById('student-explanation-text')?.textContent?.trim()
      ?? document.getElementById('last-heard')?.textContent?.trim() ?? '';
    const caption = document.getElementById('caption')?.textContent?.trim() ?? '';
    const status = document.getElementById('status')?.textContent?.trim() ?? '';
    const promptBox = document.getElementById('tutor-prompt-box');
    const pipFeedbackBlock = document.getElementById('pip-feedback-block');
    const pipFeedback = document.getElementById('pip-feedback-text')?.textContent?.trim() ?? '';
    const hash = location.hash;
    return {
      hash,
      labHidden: !lab || lab.hidden,
      dialogOpen: Boolean(dialog?.open),
      guestBannerVisible: banner && !banner.hidden,
      sceneTitle,
      studentExplanation,
      caption,
      status,
      promptBoxHidden: !promptBox || promptBox.hidden,
      pipFeedbackBlockVisible: Boolean(pipFeedbackBlock && !pipFeedbackBlock.hidden),
      pipFeedback,
    };
  });
}

async function waitLabVisible(page) {
  await page.locator('#lab:not([hidden])').waitFor({ state: 'visible', timeout: 20_000 });
}

async function enterGuestLab(page, { guestOnlyHost = false } = {}) {
  if (guestOnlyHost) await routeGuestOnlyAccount(page);
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.locator('[data-action="guest-circuit"]').waitFor({ state: 'visible', timeout: 15_000 });
  await page.click('[data-action="guest-circuit"]');
  await page.waitForSelector('#test-drive-dialog[open]');
  await page.click('#test-drive-continue');
  await waitLabVisible(page);
}

async function submitGuestExplanation(page, text) {
  const diagnoseWait = page.waitForResponse(
    (res) => res.url().includes('/api/guest/diagnose') && res.request().method() === 'POST',
    { timeout: 20_000 },
  );
  await page.fill('#answer', text);
  await page.click('#send');
  const response = await diagnoseWait;
  const body = JSON.parse(response.request().postData() || '{}');
  const result = await response.json();
  return { status: response.status(), requestBody: body, result };
}

async function run() {
  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome' });
  } catch {
    browser = await chromium.launch();
  }
  let passed = 0;
  const total = 13;

  try {
    // 0 — Guest-only homepage
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await routeGuestOnlyAccount(page);
      await page.goto(BASE, { waitUntil: 'domcontentloaded' });
      await page.locator('[data-action="guest-circuit"]').waitFor({ state: 'visible' });
      const home = await page.evaluate(() => ({
        guestCta: Boolean(document.querySelector('[data-action="guest-circuit"]')),
        catalog: Boolean(document.querySelector('.public-catalog')),
        signInHidden: document.querySelector('[data-action="sign-in"]')?.hidden === true,
        hostNotice: document.querySelector('.landing-host-notice')?.hidden === false,
        h1Hidden: document.querySelector('main > h1')?.hidden === true,
        intro: document.querySelector('.landing-hero-intro')?.textContent ?? '',
        notebook: Boolean(document.querySelector('.field-notebook')),
      }));
      assert.ok(home.guestCta && home.catalog);
      assert.equal(home.signInHidden, true);
      assert.equal(home.hostNotice, true);
      assert.equal(home.h1Hidden, true);
      assert.equal(home.notebook, false);
      assert.doesNotMatch(home.intro, /optional voice after you sign in/i);
      assert.match(home.intro, /guest tutoring without creating an account/i);
      await ctx.close();
      passed += 1;
      console.log('PASS 0 — guest-only homepage');
    }

    // 1 — Notice close
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await page.goto(BASE, { waitUntil: 'domcontentloaded' });
      await page.click('[data-action="guest-circuit"]');
      await page.waitForSelector('#test-drive-dialog[open]');
      await page.click('#test-drive-close');
      const ui = await guestUi(page);
      assert.equal(ui.labHidden, true);
      assert.equal(ui.dialogOpen, false);
      await ctx.close();
      passed += 1;
      console.log('PASS 1 — guest notice close');
    }

    // 2 — Guest entry + text-only UI
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await enterGuestLab(page);
      const ui = await guestUi(page);
      assert.match(ui.hash, /guest\/circuit|guest-series/);
      assert.equal(ui.labHidden, false);
      const labUi = await page.evaluate(() => ({
        guestTextOnly: document.getElementById('lab')?.classList.contains('guest-text-only'),
        micDisabled: document.getElementById('mic')?.disabled,
        status: document.getElementById('status')?.textContent ?? '',
        voiceControlsDisplay: getComputedStyle(document.querySelector('.voice-controls')).display,
      }));
      assert.ok(labUi.guestTextOnly);
      assert.equal(labUi.micDisabled, true);
      assert.match(labUi.status, /type your explanation/i);
      assert.equal(labUi.voiceControlsDisplay, 'none');
      await ctx.close();
      passed += 1;
      console.log('PASS 2 — guest entry text-only');
    }

    // 3 — Text tutoring (primary)
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await enterGuestLab(page);
      const sentence = 'The current is the same at both meters because there is only one path for the current to flow.';
      const { status, requestBody, result } = await submitGuestExplanation(page, sentence);
      assert.equal(status, 200);
      assert.equal(requestBody.answer, sentence);
      assert.equal(requestBody.stage, 'predict');
      assert.equal(typeof requestBody.useAi, 'boolean');
      assert.ok(['same-path', 'unclear'].includes(result.classification));
      if (!process.env.FIREWORKS_API_KEY) assert.equal(result.source, 'local');
      const after = await guestUi(page);
      assert.ok(after.studentExplanation.includes(sentence));
      assert.ok(after.pipFeedbackBlockVisible, 'Pip feedback block should be visible after diagnose');
      assert.ok(after.pipFeedback.length > 10, 'Pip feedback text should explain the response');
      assert.ok(after.promptBoxHidden, 'Opening prompt should be hidden so it is not mistaken for new feedback');
      await page.locator('#pip-feedback-block:not([hidden])').waitFor({ state: 'visible' });
      assert.match(after.status, /type your explanation|Ready/i);
      assert.equal((await page.inputValue('#answer')), '');
      await ctx.close();
      passed += 1;
      console.log('PASS 3 — text tutoring diagnose');
    }

    // 4 — Reload guest route
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await enterGuestLab(page);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await waitLabVisible(page);
      const ui = await guestUi(page);
      assert.match(ui.hash, /guest\/circuit|guest-series/);
      assert.equal(ui.labHidden, false);
      await ctx.close();
      passed += 1;
      console.log('PASS 4 — reload guest route');
    }

    // 5 — Browser back
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await enterGuestLab(page);
      await page.goBack({ waitUntil: 'domcontentloaded' });
      const ui = await guestUi(page);
      assert.equal(ui.hash, '');
      assert.equal(ui.labHidden, true);
      await page.locator('[data-action="guest-circuit"]').waitFor({ state: 'visible' });
      await ctx.close();
      passed += 1;
      console.log('PASS 5 — browser back');
    }

    // 6 — Browser forward (notice again, then lab)
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await enterGuestLab(page);
      await page.goBack({ waitUntil: 'domcontentloaded' });
      await page.goForward({ waitUntil: 'domcontentloaded' });
      let ui = await guestUi(page);
      assert.match(ui.hash, /guest\/circuit|guest-series/);
      if (ui.dialogOpen) {
        await page.click('#test-drive-continue');
      }
      await waitLabVisible(page);
      ui = await guestUi(page);
      assert.equal(ui.labHidden, false);
      await ctx.close();
      passed += 1;
      console.log('PASS 6 — browser forward');
    }

    // 7 — End guest demo
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await enterGuestLab(page);
      await page.click('#session');
      const ui = await guestUi(page);
      assert.equal(ui.hash, '');
      assert.equal(ui.labHidden, true);
      await ctx.close();
      passed += 1;
      console.log('PASS 7 — end guest demo');
    }

    // 8 — New tab copied URL
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await enterGuestLab(page);
      const guestUrl = page.url();
      const ctx2 = await browser.newContext();
      const page2 = await ctx2.newPage();
      await page2.goto(guestUrl, { waitUntil: 'domcontentloaded' });
      const ui = await guestUi(page2);
      assert.equal(ui.dialogOpen, true);
      assert.equal(ui.labHidden, true);
      await ctx.close();
      await ctx2.close();
      passed += 1;
      console.log('PASS 8 — new tab notice');
    }

    // 9 — Explanation matrix (fresh sessions)
    {
      const cases = [
        { text: 'The current is the same at both points because the circuit has one continuous path.', expect: 'same-path' },
        { text: 'The current gets used up by the first resistor.', expect: 'uses-current' },
        { text: 'I am not sure why the readings are the same.', expect: 'unclear' },
        { text: 'same', expectAny: ['same-path', 'unclear'] },
      ];
      for (const row of cases) {
        const { text } = row;
        const ctx = await browser.newContext();
        const page = await ctx.newPage();
        await enterGuestLab(page);
        const { result } = await submitGuestExplanation(page, text);
        if (row.expectAny) assert.ok(row.expectAny.includes(result.classification), `${text} → ${result.classification}`);
        else assert.equal(result.classification, row.expect, text);
        await ctx.close();
      }
      passed += 1;
      console.log('PASS 9 — explanation matrix');
    }

    // 10 — Empty input does not POST
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await enterGuestLab(page);
      let posted = false;
      page.on('request', (req) => {
        if (req.url().includes('/api/guest/diagnose')) posted = true;
      });
      await page.click('#send');
      await page.waitForTimeout(300);
      assert.equal(posted, false);
      await ctx.close();
      passed += 1;
      console.log('PASS 10 — empty input');
    }

    // 11 — Guest-only lab banner copy (no sign-in link)
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await enterGuestLab(page, { guestOnlyHost: true });
      const banner = await page.evaluate(() => ({
        text: document.getElementById('test-drive-banner-text')?.textContent ?? '',
        signInHidden: document.getElementById('guest-sign-in')?.hidden === true,
      }));
      assert.match(banner.text, /Type your explanations/i);
      assert.equal(banner.signInHidden, true);
      await ctx.close();
      passed += 1;
      console.log('PASS 11 — guest-only banner');
    }

    // 12 — Circuit calculations (code-driven meters)
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await enterGuestLab(page);
      await submitGuestExplanation(
        page,
        'The current is the same at both points because the circuit has one continuous path.',
      );
      let reading = await page.locator('#circuit-reading').textContent();
      assert.match(reading ?? '', /0\.20/);
      await page.fill('#answer', '30');
      await page.click('#send');
      await page.locator('#circuit-reading', { hasText: '0.15' }).waitFor({ state: 'visible', timeout: 10_000 });
      reading = await page.locator('#circuit-reading').textContent();
      assert.match(reading ?? '', /0\.15/);
      await page.fill('#answer', 'swap resistors');
      await page.click('#send');
      await page.locator('#circuit-reading', { hasText: '0.15' }).waitFor({ state: 'visible', timeout: 10_000 });
      await page.fill('#answer', 'fresh circuit');
      await page.click('#send');
      await page.locator('#scene-title', { hasText: /predict here/i }).waitFor({ state: 'visible', timeout: 10_000 });
      const transferDesc = await page.locator('#description').textContent();
      assert.match(transferDesc ?? '', /9 volt/);
      await ctx.close();
      passed += 1;
      console.log('PASS 12 — circuit calculations');
    }

    console.log(`\n${passed}/${total} Playwright scenarios passed`);
  } catch (err) {
    console.error('FAIL suite:', err.message || err);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

run();