const { json, request, respondError } = require("../../lib/rapidapi");

module.exports = async (req, res) => {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return json(res, 405, { ok: false, error: "method_not_allowed" });
  }
  const symbol = String(req.query && req.query.symbol || "").trim().toUpperCase();
  if (!/^[A-Z0-9._-]{1,20}$/.test(symbol)) {
    return json(res, 400, { ok: false, error: "invalid_symbol" });
  }
  try {
    const data = await request("/api/depth_40/" + encodeURIComponent(symbol));
    return json(res, 200, { ok: true, provider: "egx-live", symbol, data, receivedAt: new Date().toISOString() });
  } catch (error) {
    return respondError(res, error);
  }
};
