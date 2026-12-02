/** Operator-configured feedback misinformation reports (no server-side storage in MVP). */

export function readFeedbackReportRecipient(env = process.env) {
  const email = String(env.PIP_FEEDBACK_REPORT_EMAIL ?? "").trim();
  if (!email || !email.includes("@")) return null;
  return email;
}

export function feedbackReportPublicConfig(env = process.env) {
  const recipient = readFeedbackReportRecipient(env);
  const version = String(env.PIP_APP_VERSION ?? "1.0.0").trim() || "unavailable";
  return {
    appVersion: version,
    feedbackReportRecipient: recipient,
  };
}