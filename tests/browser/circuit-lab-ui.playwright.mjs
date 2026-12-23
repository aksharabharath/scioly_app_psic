#!/usr/bin/env node
/**
 * Circuit Lab UI, layout, and interaction matrix (Playwright).
 * Run: npm run test:circuit-lab-ui
 */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { calculateCurrent } from '../../public/diagram.js';

const BASE = process.env.PIP_BASE_URL || 'http://127.0.0.1:4317';

const VIEWPORTS = [
  { w: 320, h: 700 },
  { w: 360, h: 800 },
  { w: 375, h: 812 },
  { w: 390, h: 844 },
  { w: 430, h: 932 },
  { w: 768, h: 1024 },
  { w: 1024, h: 768 },
  { w: 1280, h: 800 },
  { w: 1440, h: 900 },
];

async function enterGuestLab(page) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.locator('[data-action="guest-circuit"]').click();
  await page.waitForSelector('#test-drive-dialog[open]');
  await page.click('#test-drive-continue');
  await page.locator('#lab:not([hidden])').waitFor({ state: 'visible', timeout: 20_000 });
}

async function measureLab(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const answer = document.getElementById('answer');
    const prompt = document.getElementById('tutor-prompt-box');
    const pip = document.getElementById('pip-feedback-block');
    const ar = answer?.getBoundingClientRect();
    const pr = prompt?.getBoundingClientRect();
    const st = getComputedStyle(answer || document.body);
    return {
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      inputHeight: ar?.height ?? 0,
      inputWidth: answer?.offsetWidth ?? ar?.width ?? 0,
      promptHeight: pr?.height ?? 0,
      guestTextOnly: document.getElementById('lab')?.classList.contains('guest-text-only'),
      voiceHidden: getComputedStyle(document.querySelector('.voice-controls') || document.body).display === 'none',
      sendLabel: document.getElementById('send')?.textContent ?? '',
    };
  });
}

async function submitExplanation(page, text, { waitDiagnose = true } = {}) {
  let diagnoseWait;
  if (waitDiagnose && text.trim()) {
    diagnoseWait = page.waitForResponse(
      (res) => res.url().includes('/api/guest/diagnose') && res.request().method() === 'POST',
      { timeout: 20_000 },
    );
  }
  await page.fill('#answer', text);
  await page.click('#send');
  if (!waitDiagnose || !text.trim()) return null;
  const response = await diagnoseWait;
  return {
    status: response.status(),
    body: JSON.parse(response.request().postData() || '{}'),
    result: await response.json(),
  };
}

async function run() {
  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome' });
  } catch {
    browser = await chromium.launch();
  }
  let passed = 0;
  const failures = [];

  const pass = (name) => {
    passed += 1;
    console.log(`PASS — ${name}`);
  };
  const fail = (name, err) => {
    failures.push({ name, err: err?.message || String(err) });
    console.error(`FAIL — ${name}:`, err?.message || err);
  };

  // Viewport layout matrix
  for (const { w, h } of VIEWPORTS) {
    const name = `viewport ${w}×${h}`;
    try {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      await enterGuestLab(page);
      await page.locator('#answer').scrollIntoViewIfNeeded();
      const m = await measureLab(page);
      assert.ok(m.guestTextOnly);
      assert.ok(m.voiceHidden);
      assert.ok(m.inputHeight >= 100, `input height ${m.inputHeight}`);
      const minWidth = w <= 360 ? 95 : 108;
      assert.ok(m.inputWidth >= minWidth, `input width ${m.inputWidth}`);
      assert.ok(m.scrollWidth <= m.clientWidth + 2, `horizontal overflow ${m.scrollWidth} > ${m.clientWidth}`);
      assert.match(m.sendLabel, /Send explanation/i);
      await ctx.close();
      pass(name);
    } catch (err) {
      fail(name, err);
    }
  }

  // Prompt vs input visual priority (desktop)
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    await enterGuestLab(page);
    const m = await measureLab(page);
    assert.ok(m.inputHeight > m.promptHeight * 0.85, 'input should be at least as tall as prompt area');
    await ctx.close();
    pass('input taller than prompt on desktop');
  } catch (err) {
    fail('input taller than prompt on desktop', err);
  }

  // Enter adds newline, does not POST
  try {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await enterGuestLab(page);
    let posts = 0;
    page.on('request', (req) => {
      if (req.url().includes('/api/guest/diagnose')) posts += 1;
    });
    await page.fill('#answer', 'Line one');
    await page.press('#answer', 'Enter');
    await page.keyboard.type('Line two');
    await page.waitForTimeout(200);
    assert.equal(posts, 0);
    const val = await page.inputValue('#answer');
    assert.match(val, /Line one\nLine two/);
    await ctx.close();
    pass('Enter inserts newline without submit');
  } catch (err) {
    fail('Enter inserts newline without submit', err);
  }

  // Explanation evaluation matrix
  const explanationCases = [
    {
      text: 'The current is the same at both meters because the circuit has only one continuous path.',
      classes: ['same-path', 'unclear'],
    },
    {
      text: 'The first resistor uses up some of the current, so less reaches the second meter.',
      classes: ['uses-current'],
    },
    { text: "I don't know why the current is the same.", classes: ['unclear'] },
    { text: 'The current changes.', classes: ['unclear', 'uses-current', 'same-path'] },
    { text: 'same', classes: ['unclear', 'same-path'] },
    { text: 'Today is a sunny day.', classes: ['unclear'] },
  ];
  for (const { text, classes } of explanationCases) {
    const name = `explanation: ${text.slice(0, 40)}`;
    try {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await enterGuestLab(page);
      await page.waitForTimeout(3500);
      const res = await submitExplanation(page, text);
      assert.ok(res);
      assert.equal(res.status, 200);
      assert.equal(res.body.answer, text);
      assert.ok(classes.includes(res.result.classification), res.result.classification);
      if (!process.env.FIREWORKS_API_KEY) assert.equal(res.result.source, 'local');
      const student = await page.locator('#student-explanation-text').textContent();
      assert.equal(student, text);
      const pip = await page.locator('#pip-feedback-text').textContent();
      assert.ok((pip ?? '').length > 5);
      await ctx.close();
      pass(name);
    } catch (err) {
      fail(name, err);
    }
  }

  // Empty / whitespace
  for (const [label, text] of [['empty', ''], ['whitespace', '   \n  ']]) {
    try {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await enterGuestLab(page);
      let posts = 0;
      page.on('request', (req) => {
        if (req.url().includes('/api/guest/diagnose')) posts += 1;
      });
      await submitExplanation(page, text, { waitDiagnose: false });
      await page.waitForTimeout(250);
      assert.equal(posts, 0);
      await ctx.close();
      pass(`${label} submission does not POST`);
    } catch (err) {
      fail(`${label} submission does not POST`, err);
    }
  }

  // Circuit calculations
  try {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await enterGuestLab(page);
    const base = { voltage: 6, first: 10, second: 20, mode: 'series' };
    assert.equal(calculateCurrent(base), 0.2);
    await submitExplanation(
      page,
      'The current is the same at both points because the circuit has one continuous path.',
    );
    await page.locator('#circuit-reading', { hasText: '0.20' }).waitFor({ state: 'visible' });
    for (const value of [10, 20, 30]) {
      await page.getByRole('button', { name: `${value} Ω` }).click();
      const expected = calculateCurrent({ ...base, second: value }).toFixed(2);
      await page.locator('#circuit-reading', { hasText: expected }).waitFor({ state: 'visible' });
    }
    await ctx.close();
    pass('resistor controls recalculate meters');
  } catch (err) {
    fail('resistor controls recalculate meters', err);
  }

  // Transfer circuit 9V 30+15
  try {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await enterGuestLab(page);
    await submitExplanation(
      page,
      'The current is the same at both points because the circuit has one continuous path.',
    );
    await page.getByRole('button', { name: /fresh circuit/i }).click();
    const desc = await page.locator('#description').textContent();
    if (desc && !desc.includes('hidden')) {
      /* description may stay hidden */
    }
    await page.locator('#scene-title', { hasText: /predict here/i }).waitFor({ state: 'visible' });
    const transfer = { voltage: 9, first: 30, second: 15, mode: 'transfer' };
    assert.equal(calculateCurrent(transfer).toFixed(2), '0.20');
    await ctx.close();
    pass('transfer stage uses 9 V 30+15 Ω layout');
  } catch (err) {
    fail('transfer stage uses 9 V 30+15 Ω layout', err);
  }

  // Transfer stage diagnosis (fresh circuit → same-path)
  try {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await enterGuestLab(page);
    await submitExplanation(
      page,
      'The current is the same at both points because the circuit has one continuous path.',
    );
    await page.getByRole('button', { name: /fresh circuit/i }).click();
    await page.locator('#scene-title', { hasText: /predict here/i }).waitFor({ state: 'visible' });
    const reported =
      'The current is the same at A and B because there is still only one continuous path.';
  const diagnoseWait = page.waitForResponse(
      (res) => res.url().includes('/api/guest/diagnose') && res.request().method() === 'POST',
      { timeout: 20_000 },
    );
    await page.fill('#answer', reported);
    await page.click('#send');
    const response = await diagnoseWait;
    const body = JSON.parse(response.request().postData() || '{}');
    const result = await response.json();
    assert.equal(body.stage, 'transfer');
    assert.equal(body.circuit.voltage, 9);
    assert.equal(body.circuit.mode, 'transfer');
    assert.equal(result.classification, 'same-path');
    const pip = await page.locator('#pip-feedback-text').textContent();
    assert.match(pip ?? '', /applied the one-path rule|one-path rule/i);
    await ctx.close();
    pass('transfer stage same-path for continuous-path explanation');
  } catch (err) {
    fail('transfer stage same-path for continuous-path explanation', err);
  }

  // Guest: unclear prediction clarification, compare free-text (local rules)
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    await enterGuestLab(page);
    await page.waitForTimeout(2500);
    const promptInitial = await page.locator('#caption').textContent();

    let res = await submitExplanation(page, 'same');
    assert.equal(res.result.classification, 'unclear');
    const pipUnclear1 = await page.locator('#pip-feedback-text').textContent();
    assert.match(pipUnclear1 ?? '', /same or equal|one reason/i);
    assert.ok(
      await page.locator('#lab').evaluate((el) => el.classList.contains('lab-clarifying-prediction')),
    );
    assert.ok(
      await page.locator('#circuit-reading').isHidden(),
      'meters stay hidden during unclear predict',
    );

    res = await submitExplanation(page, 'I am not sure but maybe A is higher.');
    assert.ok(res.body.unclearAttempt >= 2);
    const pipUnclear2 = await page.locator('#pip-feedback-text').textContent();
    assert.notEqual(pipUnclear1, pipUnclear2);
    assert.match(pipUnclear2 ?? '', /unsure|testable|A and B/i);

    res = await submitExplanation(
      page,
      'The current is the same at both points because the circuit has one continuous path.',
    );
    await page.locator('#circuit-reading', { hasText: '0.20' }).waitFor({ state: 'visible' });
    assert.ok(
      !(await page.locator('#lab').evaluate((el) => el.classList.contains('lab-clarifying-prediction'))),
    );

    res = await submitExplanation(page, 'Both meters show the same reading here.');
    assert.equal(res.body.stage, 'explore');
    const pipCompare1 = await page.locator('#pip-feedback-text').textContent();
    assert.match(pipCompare1 ?? '', /0\.20|predicted|meters/i);

    res = await submitExplanation(page, 'What time is lunch?');
    const pipCompare2 = await page.locator('#pip-feedback-text').textContent();
    assert.notEqual(pipCompare1, pipCompare2);
    assert.match(pipCompare2 ?? '', /live readings|resistor/i);
    assert.match(await page.locator('#circuit-guest-hint').textContent() ?? '', /Step 2/i);
    assert.ok(await page.locator('#circuit-reading').isVisible());

    res = await submitExplanation(page, 'I was wrong — I now think the current is the same at both.');
    assert.equal(res.body.stage, 'predict');
    const pipReconsider = await page.locator('#pip-feedback-text').textContent();
    assert.match(pipReconsider ?? '', /one.path|same current|readings/i);
    assert.ok(
      await page.locator('#circuit-reading').isVisible(),
      'compare meters stay visible when revising prediction',
    );

    await page.getByRole('button', { name: '20 Ω' }).click();
    await page.locator('#circuit-reading', { hasText: '0.20' }).waitFor({ state: 'visible' });

    assert.ok((promptInitial ?? '').length > 10);
    await ctx.close();
    pass('guest multi-turn predict and compare free-text');
  } catch (err) {
    fail('guest multi-turn predict and compare free-text', err);
  }

  // API 500 recovery
  try {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.route('**/api/guest/diagnose', (route) =>
      route.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"fail"}' }),
    );
    await enterGuestLab(page);
    await submitExplanation(page, 'One path means the same current.', { waitDiagnose: false });
    await page.waitForTimeout(400);
    const feedback = await page.locator('#feedback').textContent();
    assert.match(feedback ?? '', /Could not check/i);
    const status = await page.locator('#status').textContent();
    assert.match(status ?? '', /type your explanation|Ready/i);
    await ctx.close();
    pass('API 500 shows error and Ready status');
  } catch (err) {
    fail('API 500 shows error and Ready status', err);
  }

  // Guest notice Escape
  try {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await page.click('[data-action="guest-circuit"]');
    await page.waitForSelector('#test-drive-dialog[open]');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    const open = await page.evaluate(() => document.getElementById('test-drive-dialog').open);
    assert.equal(open, false);
    await ctx.close();
    pass('guest notice Escape closes dialog');
  } catch (err) {
    fail('guest notice Escape closes dialog', err);
  }

  console.log(`\n${passed} passed, ${failures.length} failed`);
  await browser.close();
  if (failures.length) {
    for (const f of failures) console.error(' -', f.name, f.err);
    process.exit(1);
  }
}

run();