import { dispatchAccountRoute } from "../../lib/account-route.mjs";

export default async function handler(req, res) {
  await dispatchAccountRoute(req, res, "/api/account/register");
}