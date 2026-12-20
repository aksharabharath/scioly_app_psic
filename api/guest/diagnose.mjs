import { createGuestRuntime, handleGuestDiagnose } from "../../lib/guest-handlers.mjs";
import { sendError } from "../../lib/http.mjs";

const runtime = createGuestRuntime(process.env);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    sendError(res, 405, "Method not allowed.");
    return;
  }
  await handleGuestDiagnose(req, res, runtime);
}