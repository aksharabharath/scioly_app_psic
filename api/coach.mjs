import { handleApiCoach } from "../lib/authenticated-api.mjs";

export default async function handler(req, res) {
  await handleApiCoach(req, res);
}