const { json, request, respondError } = require("../../lib/rapidapi");

module.exports = async (req, res) => {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return json(res, 405, { ok: false, error: "method_not_allowed" });
  }
  try {
    const data = await request("/api/summary");
    return json(res, 200, { ok: true, provider: "egx-live", data, receivedAt: new Date().toISOString() });
  } catch (error) {
    return respondError(res, error);
  }
};
