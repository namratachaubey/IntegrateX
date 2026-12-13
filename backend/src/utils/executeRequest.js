import RequestLog from "../models/RequestLog.js";

export async function executeRequest(config) {
  const started = Date.now();
  const method = String(config.method || "GET").toUpperCase();
  const url = String(config.url || "");
  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("Only HTTP and HTTPS URLs are supported.");
    const query = new URLSearchParams();
    Object.entries(config.params || {}).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value) !== "") query.set(key, String(value));
    });
    query.forEach((value, key) => parsed.searchParams.set(key, value));
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    const options = { method, headers: { ...(config.headers || {}) }, signal: controller.signal };
    if (["POST", "PUT", "PATCH"].includes(method) && config.body !== undefined && config.body !== null) {
      options.body = typeof config.body === "string" ? config.body : JSON.stringify(config.body);
      if (!Object.keys(options.headers).some(k => k.toLowerCase() === "content-type")) options.headers["Content-Type"] = "application/json";
    }
    const response = await fetch(parsed, options);
    clearTimeout(timeout);
    const raw = await response.text();
    let data = raw;
    try { data = raw ? JSON.parse(raw) : null; } catch {}
    const durationMs = Date.now() - started;
    await RequestLog.create({ method, url: parsed.toString(), status: response.status, durationMs, success: response.ok });
    return { ok: response.ok, status: response.status, statusText: response.statusText, durationMs,
      headers: Object.fromEntries(response.headers.entries()), data };
  } catch (error) {
    const durationMs = Date.now() - started;
    const message = error.name === "AbortError" ? "Request timed out after 15 seconds." : error.message;
    await RequestLog.create({ method, url, status: 0, durationMs, success: false, error: message });
    return { ok: false, status: 0, statusText: "Request failed", durationMs, headers: {}, data: null, error: message };
  }
}
