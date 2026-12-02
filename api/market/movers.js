const { json, request, respondError } = require("../../lib/rapidapi");

module.exports = async (req, res) => {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return json(res, 405, { ok: false, error: "method_not_allowed" });
  }
  const limit = Math.min(50, Math.max(1, Number(req.query && req.query.limit) || 10));
  try {
    const data = await request("/api/movers?limit=" + limit);
    return json(res, 200, { ok: true, provider: "egx-live", data, receivedAt: new Date().toISOString() });
  } catch (error) {
    return respondError(res, error);
  }
};
