import {
  FEEDBACK_REPORT_REASONS,
  buildFeedbackReportMailto,
  buildFeedbackReportMetadata,
  feedbackReportDeliveryState,
  isGeneratedInterpretation,
  redactFeedbackExcerpt,
} from "./feedback-report.mjs";

/** @param {string} mailto */
export function openFeedbackReportDraft(mailto) {
  if (typeof window.__pipCaptureFeedbackReportMailto === "function") {
    window.__pipCaptureFeedbackReportMailto(mailto);
    return;
  }
  window.location.href = mailto;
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
  const excerptBlock = $("feedback-report-excerpt-consent");
  const excerptHint = $("feedback-report-excerpt-hint");
  const excerptCheck = $("feedback-report-include-excerpt");
  if (!wrap || !openBtn || !dialog || !form) return;

  let lastReportedSnapshotId = null;

  function setStatus(message) {
    if (statusEl) statusEl.textContent = message ?? "";
  }

  function updateExcerptConsentVisibility(snapshot) {
    if (!excerptBlock || !excerptCheck || !excerptHint) return;
    const generated =
      snapshot &&
      isGeneratedInterpretation(snapshot.interpretationSource) &&
      snapshot.pipFeedbackText;
    excerptBlock.hidden = !generated;
    excerptCheck.checked = false;
    if (generated) {
      const preview = redactFeedbackExcerpt(snapshot.pipFeedbackText);
      excerptHint.textContent =
        "Optional: include a short redacted excerpt of Pip’s feedback (280 characters max) to help investigate. Your explanation is not included.";
    }
  }

  openBtn.addEventListener("click", () => {
    const snapshot = deps.getSnapshot();
    if (!snapshot?.pipFeedbackText) {
      setStatus("There is no Pip feedback visible to report right now.");
      return;
    }
    setStatus("");
    updateExcerptConsentVisibility(snapshot);
    dialog.showModal();
    form.querySelector('input[name="feedback-report-reason"]')?.focus();
  });

  $("feedback-report-cancel")?.addEventListener("click", () => dialog.close());

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const snapshot = deps.getSnapshot();
    if (!snapshot) {
      setStatus("This feedback is no longer available to report.");
      return;
    }
    const reasonEl = form.querySelector('input[name="feedback-report-reason"]:checked');
    const reasonId = reasonEl?.value;
    if (!reasonId) {
      setStatus("Choose a reason for the report.");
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

    let excerpt = "";
    if (
      excerptCheck?.checked &&
      isGeneratedInterpretation(snapshot.interpretationSource) &&
      snapshot.pipFeedbackText
    ) {
      excerpt = redactFeedbackExcerpt(snapshot.pipFeedbackText);
    }

    const mailto = buildFeedbackReportMailto({
      recipient: deps.getRecipient(),
      metadata,
      excerpt,
    });
    lastReportedSnapshotId = snapshot.snapshotId ?? null;
    openFeedbackReportDraft(mailto);
    setStatus(
      "Report draft opened in your email app. Send the message to complete the report. Pip does not receive it until you send.",
    );
    dialog.close();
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