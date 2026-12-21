import { handleApiConfig } from "../lib/authenticated-api.mjs";

export default async function handler(req, res) {
  await handleApiConfig(req, res);
}