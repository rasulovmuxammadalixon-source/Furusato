// The single place that talks HTTP to the FURUSATO backend.
// Every backend response is { success, data } or { success: false, message, error };
// request() unwraps that envelope and turns failures into ApiError so callers
// can branch on `error.code` instead of parsing message strings.

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, { status = 0, code = "ERROR" } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

/**
 * @param {string} path            e.g. "/menu?lang=en" (relative to NEXT_PUBLIC_API_URL)
 * @param {object} [options]
 * @param {string} [options.method]
 * @param {object} [options.body]      JSON body
 * @param {FormData} [options.formData] multipart body (sets no Content-Type so the browser adds the boundary)
 * @param {string} [options.token]     admin JWT
 * @returns {Promise<{data: any, pagination?: object}>} the parsed envelope
 */
export async function request(path, { method = "GET", body, formData, token } = {}) {
  if (!API_URL) {
    throw new ApiError(
      "NEXT_PUBLIC_API_URL is not set. Copy .env.local.example to .env.local and point it at the backend.",
      { code: "NO_API_URL" }
    );
  }

  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: formData ?? (body !== undefined ? JSON.stringify(body) : undefined),
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Could not reach the server.", { code: "NETWORK_ERROR" });
  }

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    // Non-JSON response (proxy error page, 502 from a sleeping host, ...).
  }

  if (!res.ok || !payload || payload.success === false) {
    throw new ApiError(payload?.message || `Request failed (${res.status}).`, {
      status: res.status,
      code: payload?.error || `HTTP_${res.status}`,
    });
  }

  return payload;
}
