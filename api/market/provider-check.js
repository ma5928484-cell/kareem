const { json, request, respondError } = require("../../lib/rapidapi");

module.exports = async (req, res) => {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return json(res, 405, { ok: false, error: "method_not_allowed" });
  }
  try {
    const data = await request("/api/price/COMI");
    const quote = data && (data.data || data.quote || data);
    const hasPrice = quote && ["last", "price", "last_price"].some((key) => Number.isFinite(Number(quote[key])));
    const timestamp = quote && (quote.updated_at || quote.timestamp || quote.time);
    const ageSeconds = timestamp ? Math.max(0, (Date.now() - new Date(timestamp).getTime()) / 1000) : null;
    const fresh = ageSeconds !== null && Number.isFinite(ageSeconds) && ageSeconds <= 120;
    return json(res, 200, {
      ok: Boolean(hasPrice && fresh),
      state: !hasPrice ? "invalid_quote_payload" : !fresh ? "stale_or_missing_timestamp" : "connected",
      provider: "egx-live",
      probeSymbol: "COMI",
      priceReceived: Boolean(hasPrice),
      sourceTimestamp: timestamp || null,
      ageSeconds: ageSeconds !== null && Number.isFinite(ageSeconds) ? Math.round(ageSeconds) : null,
      marketData: hasPrice && fresh ? "fresh_quote_received" : "not_verified",
      message: hasPrice && fresh
        ? "EGX Live returned a timestamped quote for COMI."
        : "A fresh timestamped quote could not be verified. Live status remains disabled.",
      checkedAt: new Date().toISOString()
    });
  } catch (error) {
    return respondError(res, error);
  }
};
