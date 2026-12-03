import {
  FEEDBACK_REPORT_REASONS,
  attemptFeedbackReportMailto,
  buildFeedbackReportMailto,
  buildFeedbackReportMetadata,
  feedbackReportDeliveryState,
  feedbackReportHandoffMessage,
} from "./feedback-report.mjs";

/** @deprecated Use attemptFeedbackReportMailto */
export function openFeedbackReportDraft(mailto) {
  attemptFeedbackReportMailto(mailto);
}

/**
 * @param {{ getSnapshot: () => object | null, getRecipient: () => string | null, getAppVersion: () => string }} deps
 */
export function initFeedbackReportUi(deps) {
  const $ = (id) => document.getElementById(id);
  const wrap = $("feedback-report-wrap");
  const openBtn = $("feedback-report-open");
  const dialog = $("feedback-report-dialog");
  const form = $("feedback-report-form");
  const statusEl = $("feedback-report-status");
  if (!wrap || !openBtn || !dialog || !form) return;

  let lastReportedSnapshotId = null;
  let handoffInProgress = false;
  const submitBtn = form.querySelector('button[type="submit"]');

  function setStatus(message) {
    if (statusEl) statusEl.textContent = message ?? "";
  }

  openBtn.addEventListener("click", () => {
    const snapshot = deps.getSnapshot();
    if (!snapshot?.pipFeedbackText) {
      setStatus("There is no Pip feedback visible to report right now.");
      return;
    }
    setStatus("");
    dialog.showModal();
    form.querySelector('input[name="feedback-report-reason"]')?.focus();
  });

  $("feedback-report-cancel")?.addEventListener("click", () => dialog.close());

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (handoffInProgress) return;
    const snapshot = deps.getSnapshot();
    if (!snapshot) {
      setStatus("This feedback is no longer available to report.");
      return;
    }
    const reasonEl = form.querySelector('input[name="feedback-report-reason"]:checked');
    const reasonId = reasonEl?.value;
    if (!reasonId) {
      setStatus("Please pick what was the problem.");
      return;
    }

    const reportedAt =
      typeof snapshot.reportedAt === "string" ? snapshot.reportedAt : new Date().toISOString();
    const metadata = buildFeedbackReportMetadata({
      lessonId: snapshot.lessonId,
      stage: snapshot.stage,
      classification: snapshot.classification,
      interpretationSource: snapshot.interpretationSource,
      presentationCategory: snapshot.presentationCategory,
      feedbackDisposition: snapshot.feedbackDisposition,
      reasonId,
      appVersion: deps.getAppVersion(),
      reportedAt,
    });

    const delivery = feedbackReportDeliveryState(deps.getRecipient());
    if (!delivery.canDeliver) {
      setStatus(
        "Report prepared, but Pip cannot deliver it yet because no report recipient is configured on this server. Ask your teacher or the site operator for a contact path.",
      );
      dialog.close();
      return;
    }

    handoffInProgress = true;
    if (submitBtn) submitBtn.disabled = true;
    try {
      const mailto = buildFeedbackReportMailto({
        recipient: deps.getRecipient(),
        metadata,
        excerpt: "",
      });
      lastReportedSnapshotId = snapshot.snapshotId ?? null;
      const handoff = attemptFeedbackReportMailto(mailto);
      setStatus(feedbackReportHandoffMessage(handoff.outcome));
      dialog.close();
    } finally {
      handoffInProgress = false;
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  return {
    setReportable(snapshot) {
      const show =
        snapshot &&
        snapshot.feedbackDisposition === "shown" &&
        Boolean(snapshot.pipFeedbackText?.trim());
      wrap.hidden = !show;
      if (show && snapshot.snapshotId !== lastReportedSnapshotId) {
        setStatus("");
      }
    },
    clearReportable() {
      wrap.hidden = true;
      setStatus("");
    },
  };
}

export { FEEDBACK_REPORT_REASONS };