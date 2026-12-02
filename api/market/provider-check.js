const json = (res, status, body) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
};

module.exports = async (req, res) => {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return json(res, 405, { ok: false, error: "method_not_allowed" });
  }

  const provider = (process.env.EGX_PROVIDER || "").toLowerCase();
  const base = (process.env.EGX_API_BASE_URL || "").replace(/\/+$/, "");
  const key = process.env.EGX_API_KEY || "";

  if (!provider || !base || !key) {
    return json(res, 200, {
      ok: false,
      state: "not_configured",
      message: "Set EGX_PROVIDER, EGX_API_BASE_URL and EGX_API_KEY in Vercel Environment Variables."
    });
  }

  if (provider !== "egxapi") {
    return json(res, 400, {
      ok: false,
      state: "unsupported_provider",
      message: "This connectivity probe currently supports EGXAPI only."
    });
  }

  let endpoint;
  try {
    const parsed = new URL(base);
    if (parsed.protocol !== "https:") throw new Error("HTTPS required");
    endpoint = new URL("/v2/account", parsed.origin).toString();
  } catch (_) {
    return json(res, 400, {
      ok: false,
      state: "invalid_base_url",
      message: "EGX_API_BASE_URL must be a valid HTTPS origin."
    });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const upstream = await fetch(endpoint, {
      method: "GET",
      headers: {
        Authorization: "Bearer " + key,
        "X-EGX-Env": "paper",
        Accept: "application/json"
      },
      signal: controller.signal
    });

    if (!upstream.ok) {
      return json(res, 200, {
        ok: false,
        state: "authentication_or_upstream_error",
        upstreamStatus: upstream.status,
        message: upstream.status === 401 || upstream.status === 403
          ? "The provider rejected the key or its permissions."
          : "The provider account endpoint did not return a successful response."
      });
    }

    await upstream.text();
    return json(res, 200, {
      ok: true,
      state: "credentials_valid",
      provider: "egxapi",
      environment: "paper",
      accountEndpoint: "reachable",
      marketData: "not_yet_verified",
      message: "The paper account endpoint accepted the credentials. This does not yet verify quote, trade, order-book or redistribution permissions.",
      checkedAt: new Date().toISOString()
    });
  } catch (error) {
    return json(res, 200, {
      ok: false,
      state: error && error.name === "AbortError" ? "timeout" : "provider_unreachable",
      message: "Could not complete the provider connectivity check."
    });
  } finally {
    clearTimeout(timeout);
  }
};