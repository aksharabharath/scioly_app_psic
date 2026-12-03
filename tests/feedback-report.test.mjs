import test from "node:test";
import assert from "node:assert/strict";
import {
  FEEDBACK_REPORT_REASONS,
  buildFeedbackReportMailto,
  buildFeedbackReportMetadata,
  feedbackIdFromContext,
  attemptFeedbackReportMailto,
  feedbackReportDeliveryState,
  feedbackReportHandoffMessage,
  GUEST_FEEDBACK_REPORT_HANDOFF_MESSAGE,
  isGeneratedInterpretation,
  redactFeedbackExcerpt,
} from "../public/feedback-report.mjs";
import {
  feedbackReportPublicConfig,
  readFeedbackReportRecipient,
} from "../lib/feedback-report-config.mjs";
import { guestConfigPayload } from "../lib/guest-handlers.mjs";

test("all report reasons are defined", () => {
  assert.equal(FEEDBACK_REPORT_REASONS.length, 4);
  const ids = FEEDBACK_REPORT_REASONS.map((r) => r.id);
  assert.deepEqual(ids, [
    "scientifically-incorrect",
    "misunderstood-explanation",
    "confusing-unclear",
    "other",
  ]);
});

test("metadata uses presentation category as feedback id when available", () => {
  assert.equal(
    feedbackIdFromContext({
      presentationCategory: "contradictory-equal-and-less",
      stage: "predict",
      classification: "unclear",
    }),
    "contradictory-equal-and-less",
  );
  assert.equal(
    feedbackIdFromContext({ stage: "predict", classification: "unclear" }),
    "predict:unclear",
  );
  assert.equal(feedbackIdFromContext({}), "unavailable");
});

test("metadata omits learner explanation and chat fields", () => {
  const meta = buildFeedbackReportMetadata({
    lessonId: "series",
    stage: "predict",
    classification: "unclear",
    interpretationSource: "local",
    presentationCategory: "contradictory-equal-and-less",
    feedbackDisposition: "shown",
    reasonId: "scientifically-incorrect",
    appVersion: "1.0.0",
    reportedAt: "2026-12-23T18:00:00.000Z",
  });
  assert.deepEqual(Object.keys(meta).sort(), [
    "appVersion",
    "classification",
    "feedbackDisposition",
    "feedbackId",
    "interpretationSource",
    "lessonId",
    "reason",
    "reportedAt",
    "stage",
  ]);
  assert.equal(meta.feedbackDisposition, "shown");
});

test("blocked or missing fields stay unavailable not fabricated", () => {
  const meta = buildFeedbackReportMetadata({});
  assert.equal(meta.lessonId, "unavailable");
  assert.equal(meta.feedbackId, "unavailable");
  assert.equal(meta.feedbackDisposition, "unavailable");
});

test("mailto draft contains metadata only unless excerpt consented", () => {
  const meta = buildFeedbackReportMetadata({
    lessonId: "series",
    stage: "predict",
    classification: "unclear",
    interpretationSource: "deepseek",
    presentationCategory: "test",
    feedbackDisposition: "shown",
    reasonId: "other",
    appVersion: "1.0.0",
    reportedAt: "2026-12-23T18:00:00.000Z",
  });
  const without = buildFeedbackReportMailto({
    recipient: "reviewer@example.com",
    metadata: meta,
    excerpt: "",
  });
  assert.match(without, /^mailto:reviewer@example.com/);
  assert.match(decodeURIComponent(without), /"lessonId": "series"/);
  assert.doesNotMatch(decodeURIComponent(without), /learner explanation/i);

  const withExcerpt = buildFeedbackReportMailto({
    recipient: "reviewer@example.com",
    metadata: meta,
    excerpt: "Both meters read 0.20 A.",
  });
  assert.match(decodeURIComponent(withExcerpt), /Optional redacted Pip feedback excerpt/);
});

test("excerpt consent applies only to generated cloud interpretation", () => {
  assert.equal(isGeneratedInterpretation("deepseek"), true);
  assert.equal(isGeneratedInterpretation("local"), false);
});

test("excerpt redaction truncates long generated text", () => {
  const long = "x".repeat(400);
  assert.ok(redactFeedbackExcerpt(long).length <= 280);
});

test("missing report destination cannot deliver", () => {
  assert.equal(feedbackReportDeliveryState(null).canDeliver, false);
  assert.equal(feedbackReportDeliveryState("bad").canDeliver, false);
  assert.equal(feedbackReportDeliveryState("ops@example.com").canDeliver, true);
});

test("readFeedbackReportRecipient rejects invalid env", () => {
  assert.equal(readFeedbackReportRecipient({ PIP_FEEDBACK_REPORT_EMAIL: "" }), null);
  assert.equal(readFeedbackReportRecipient({ PIP_FEEDBACK_REPORT_EMAIL: "not-an-email" }), null);
  assert.equal(
    readFeedbackReportRecipient({ PIP_FEEDBACK_REPORT_EMAIL: " reviewer@example.com " }),
    "reviewer@example.com",
  );
});

test("guest config exposes report fields without inventing recipient", () => {
  const closed = guestConfigPayload({});
  assert.equal(closed.feedbackReportRecipient, null);
  assert.equal(closed.appVersion, "1.0.0");
  const open = guestConfigPayload({
    PIP_FEEDBACK_REPORT_EMAIL: "reports@example.com",
    PIP_APP_VERSION: "1.0.0-test",
  });
  assert.equal(open.feedbackReportRecipient, "reports@example.com");
  assert.equal(open.appVersion, "1.0.0-test");
});

test("guest config report settings match feedbackReportPublicConfig helper", () => {
  const env = { PIP_FEEDBACK_REPORT_EMAIL: "a@b.co", PIP_APP_VERSION: "2.0.0" };
  assert.deepEqual(feedbackReportPublicConfig(env), {
    appVersion: "2.0.0",
    feedbackReportRecipient: "a@b.co",
  });
});

test("mailto handoff status uses child message and never claims email opened", () => {
  for (const outcome of ["attempted", "handoff_confirmed", "invalid", "unavailable"]) {
    assert.equal(feedbackReportHandoffMessage(outcome), GUEST_FEEDBACK_REPORT_HANDOFF_MESSAGE);
    assert.doesNotMatch(
      feedbackReportHandoffMessage(outcome),
      /draft opened|your email opened|successfully opened/i,
    );
  }
  assert.match(GUEST_FEEDBACK_REPORT_HANDOFF_MESSAGE, /We tried to open your email app/);
  assert.match(GUEST_FEEDBACK_REPORT_HANDOFF_MESSAGE, /Ask an adult for help/);
});

test("attemptFeedbackReportMailto uses test capture as only confirmed handoff", () => {
  const captured = [];
  const mailto = "mailto:reports@example.com?subject=hi";
  const outcome = attemptFeedbackReportMailto(mailto, {
    window: {
      __pipCaptureFeedbackReportMailto: (url) => captured.push(url),
    },
    document: { body: { appendChild() {}, removeChild() {} } },
  });
  assert.equal(outcome.outcome, "handoff_confirmed");
  assert.deepEqual(captured, [mailto]);
});

test("attemptFeedbackReportMailto returns attempted after anchor click only", () => {
  let anchorClicked = false;
  const body = {
    appendChild(node) {
      node.click();
    },
    removeChild() {},
  };
  const document = {
    body,
    createElement() {
      return {
        href: "",
        rel: "",
        style: {},
        click() {
          anchorClicked = true;
        },
        remove() {},
      };
    },
  };
  const outcome = attemptFeedbackReportMailto("mailto:a@b.co", {
    window: {},
    document,
  });
  assert.equal(outcome.outcome, "attempted");
  assert.equal(anchorClicked, true);
});

test("attemptFeedbackReportMailto does not use window.open for mailto", () => {
  let openCalled = false;
  const document = {
    body: {
      appendChild(node) {
        node.click();
      },
    },
    createElement() {
      return { href: "", rel: "", style: {}, click() {}, remove() {} };
    },
  };
  attemptFeedbackReportMailto("mailto:a@b.co", {
    window: { open() { openCalled = true; return null; } },
    document,
  });
  assert.equal(openCalled, false);
});