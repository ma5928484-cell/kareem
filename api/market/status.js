const json = (res, status, body) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
};

module.exports = (req, res) => {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return json(res, 405, { ok: false, error: "method_not_allowed" });
  }

  const provider = process.env.EGX_PROVIDER || "";
  const apiBaseUrl = process.env.EGX_API_BASE_URL || "";
  const apiKey = process.env.EGX_API_KEY || "";

  const configured = Boolean(provider && apiBaseUrl && apiKey);
  let baseUrlValid = false;
  if (apiBaseUrl) {
    try {
      const parsed = new URL(apiBaseUrl);
      baseUrlValid = parsed.protocol === "https:";
    } catch (_) {
      baseUrlValid = false;
    }
  }

  const ready = configured && baseUrlValid;

  return json(res, 200, {
    ok: true,
    provider: provider || null,
    state: ready ? "configured" : "not_configured",
    credentialsPresent: Boolean(apiKey),
    baseUrlValid,
    capabilities: {
      quotes: false,
      trades: false,
      orderBook: false,
      websocket: false
    },
    message: ready
      ? "Provider credentials are present. Endpoint contract validation is still required."
      : "No verified market-data provider is configured. No market prices are being served.",
    checkedAt: new Date().toISOString()
  });
};