import { handleApiSpeech } from "../lib/authenticated-api.mjs";

export default async function handler(req, res) {
  await handleApiSpeech(req, res);
}