const { json, config, validHost } = require("../../lib/rapidapi");

module.exports = (req, res) => {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return json(res, 405, { ok: false, error: "method_not_allowed" });
  }
  const { key, host } = config();
  const credentialsPresent = Boolean(key && host && validHost(host));
  return json(res, 200, {
    ok: true,
    provider: "egx-live",
    state: credentialsPresent ? "configured" : "not_configured",
    credentialsPresent,
    capabilities: {
      quotes: true,
      marketSummary: true,
      movers: true,
      symbols: true,
      orderBook: true,
      websocket: false
    },
    message: credentialsPresent
      ? "EGX Live credentials are configured. A live quote probe is required before the feed is marked connected."
      : "Add EGX_LIVE_RAPIDAPI_KEY and EGX_LIVE_RAPIDAPI_HOST in Vercel Environment Variables.",
    checkedAt: new Date().toISOString()
  });
};
