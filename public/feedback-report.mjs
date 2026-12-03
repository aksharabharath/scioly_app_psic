export const FEEDBACK_REPORT_REASONS = [
  { id: "scientifically-incorrect", label: "Scientifically incorrect" },
  { id: "misunderstood-explanation", label: "Misunderstood my explanation" },
  { id: "confusing-unclear", label: "Confusing or unclear" },
  { id: "other", label: "Other" },
];

const MAX_EXCERPT_CHARS = 280;

export function feedbackIdFromContext({ presentationCategory, stage, classification } = {}) {
  if (presentationCategory) return presentationCategory;
  if (stage && classification && classification !== "unavailable") {
    return `${stage}:${classification}`;
  }
  return "unavailable";
}

/**
 * @param {object} input
 * @returns {object} metadata only — no learner explanation or chat
 */
export function buildFeedbackReportMetadata(input) {
  const {
    lessonId,
    stage,
    classification,
    interpretationSource,
    presentationCategory,
    feedbackDisposition,
    reasonId,
    appVersion,
    reportedAt,
  } = input;
  return {
    lessonId: lessonId ?? "unavailable",
    feedbackId: feedbackIdFromContext({
      presentationCategory,
      stage,
      classification,
    }),
    appVersion: appVersion ?? "unavailable",
    reason: reasonId ?? "unavailable",
    feedbackDisposition: feedbackDisposition ?? "unavailable",
    stage: stage ?? "unavailable",
    classification: classification ?? "unavailable",
    interpretationSource: interpretationSource ?? "unavailable",
    reportedAt: reportedAt ?? "unavailable",
  };
}

export function redactFeedbackExcerpt(text) {
  const trimmed = String(text ?? "").replace(/\s+/g, " ").trim();
  if (!trimmed) return "";
  if (trimmed.length <= MAX_EXCERPT_CHARS) return trimmed;
  return `${trimmed.slice(0, MAX_EXCERPT_CHARS - 1)}…`;
}

export function buildFeedbackReportMailto({ recipient, metadata, excerpt }) {
  const subject = encodeURIComponent(
    `[Pip feedback report] ${metadata.lessonId} · ${metadata.feedbackId}`,
  );
  const lines = [
    "Pip feedback report (metadata only unless optional excerpt below).",
    "",
    JSON.stringify(metadata, null, 2),
  ];
  if (excerpt) {
    lines.push("", "Optional redacted Pip feedback excerpt (learner consented):", excerpt);
  }
  lines.push(
    "",
    "This draft was prepared on the learner device. It is not stored on Pip servers unless you send the email.",
  );
  const body = encodeURIComponent(lines.join("\n"));
  return `mailto:${recipient}?subject=${subject}&body=${body}`;
}

export function feedbackReportDeliveryState(recipient) {
  if (recipient && String(recipient).includes("@")) {
    return { mode: "mailto", canDeliver: true };
  }
  return { mode: "none", canDeliver: false };
}

/** @typedef {'handoff_confirmed' | 'attempted' | 'invalid' | 'unavailable'} FeedbackReportHandoffOutcome */

export const GUEST_FEEDBACK_REPORT_HANDOFF_MESSAGE =
  "We tried to open your email app. If it opened, send the email to report this problem. " +
  "If it didn't, Pip hasn't received your report yet. Ask an adult for help.";

/**
 * Try to hand off a mailto URL to the system. Browsers do not report whether a mail
 * client opened. The test capture hook only records the URL for automated tests.
 *
 * @param {string} mailto
 * @param {{ window?: Window; document?: Document }} [env]
 * @returns {{ outcome: FeedbackReportHandoffOutcome }}
 */
export function attemptFeedbackReportMailto(mailto, env = {}) {
  const mailtoStr = String(mailto ?? "");
  if (!mailtoStr.startsWith("mailto:")) {
    return { outcome: "invalid" };
  }

  const win = env.window ?? (typeof window !== "undefined" ? window : undefined);
  const doc = env.document ?? (typeof document !== "undefined" ? document : undefined);

  if (typeof win?.__pipCaptureFeedbackReportMailto === "function") {
    win.__pipCaptureFeedbackReportMailto(mailtoStr);
    return { outcome: "handoff_confirmed" };
  }

  if (!win || !doc?.body) {
    return { outcome: "unavailable" };
  }

  const link = doc.createElement("a");
  link.href = mailtoStr;
  link.rel = "noopener noreferrer";
  link.style.display = "none";
  doc.body.appendChild(link);
  link.click();
  link.remove();

  return { outcome: "attempted" };
}

/**
 * @param {FeedbackReportHandoffOutcome} outcome
 * @returns {string}
 */
export function feedbackReportHandoffMessage(_outcome) {
  return GUEST_FEEDBACK_REPORT_HANDOFF_MESSAGE;
}

export function isGeneratedInterpretation(source) {
  return source === "deepseek";
}