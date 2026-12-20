import { createGuestRuntime, handleGuestConfig } from "../../lib/guest-handlers.mjs";
import { sendError } from "../../lib/http.mjs";

const runtime = createGuestRuntime(process.env);

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    sendError(res, 405, "Method not allowed.");
    return;
  }
  await handleGuestConfig(req, res, runtime);
}