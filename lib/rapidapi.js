const json = (res, status, body) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
};

const config = () => ({
  key: process.env.EGX_LIVE_RAPIDAPI_KEY || "",
  host: process.env.EGX_LIVE_RAPIDAPI_HOST || ""
});

const validHost = (host) => /^[a-z0-9.-]+\.p\.rapidapi\.com$/i.test(host);

const request = async (path) => {
  const { key, host } = config();
  if (!key || !host || !validHost(host)) {
    const error = new Error("EGX Live RapidAPI credentials are not configured.");
    error.code = "not_configured";
    throw error;
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch("https://" + host + path, {
      method: "GET",
      headers: {
        "X-RapidAPI-Key": key,
        "X-RapidAPI-Host": host,
        Accept: "application/json"
      },
      signal: controller.signal
    });
    const raw = await response.text();
    let data;
    try { data = raw ? JSON.parse(raw) : null; } catch (_) { data = { raw }; }
    if (!response.ok) {
      const error = new Error("EGX Live upstream request failed.");
      error.code = "upstream_error";
      error.status = response.status;
      throw error;
    }
    return data;
  } catch (error) {
    if (error && error.name === "AbortError") error.code = "timeout";
    throw error;
  } finally {
    clearTimeout(timeout);
  }
};

const respondError = (res, error) => {
  if (error.code === "not_configured") {
    return json(res, 503, { ok: false, state: "not_configured", message: "EGX Live RapidAPI credentials are not configured." });
  }
  if (error.code === "timeout") {
    return json(res, 504, { ok: false, state: "timeout", message: "EGX Live did not respond before the timeout." });
  }
  return json(res, error.status || 502, {
    ok: false,
    state: "upstream_error",
    upstreamStatus: error.status || null,
    message: "EGX Live request failed."
  });
};

module.exports = { json, config, validHost, request, respondError };
