import { handleApiSpeech, handleApiTranscribe } from "../lib/authenticated-api.mjs";

function readPipRoute(req) {
  const fromQuery = req.query?.__pip_route;
  if (typeof fromQuery === "string" && fromQuery) return fromQuery;
  if (Array.isArray(fromQuery) && typeof fromQuery[0] === "string" && fromQuery[0]) {
    return fromQuery[0];
  }
  try {
    const base = req.headers?.["x-forwarded-proto"]
      ? `${req.headers["x-forwarded-proto"]}://${req.headers.host ?? "localhost"}`
      : "http://localhost";
    const url = new URL(req.url ?? "/", base);
    return url.searchParams.get("__pip_route");
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  const route = readPipRoute(req);
  if (route === "speech") {
    await handleApiSpeech(req, res);
    return;
  }
  if (route === "transcribe") {
    await handleApiTranscribe(req, res);
    return;
  }
  res.statusCode = 404;
  res.setHeader?.("content-type", "application/json; charset=utf-8");
  res.end(JSON.stringify({ error: "Not found" }));
}