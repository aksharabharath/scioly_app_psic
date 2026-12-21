import { handleApiDiagnose } from "../lib/authenticated-api.mjs";

export default async function handler(req, res) {
  await handleApiDiagnose(req, res);
}