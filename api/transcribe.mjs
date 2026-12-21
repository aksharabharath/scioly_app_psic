import { handleApiTranscribe } from "../lib/authenticated-api.mjs";

export default async function handler(req, res) {
  await handleApiTranscribe(req, res);
}