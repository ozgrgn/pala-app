// Every helper resolves to an object; callers can always read response.status.
// Failures that never reached the API (offline, CORS, non-JSON body) come back
// as { status: false, networkError: true, message } so pages can show a toast
// instead of crashing on `undefined`.

const NETWORK_MESSAGE = JSON.stringify({
  tr: "Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.",
  en: "Could not reach the server. Check your connection and try again.",
  de: "Server nicht erreichbar. Bitte Verbindung prüfen und erneut versuchen.",
});

const BAD_RESPONSE_MESSAGE = JSON.stringify({
  tr: "Sunucudan beklenmeyen bir yanıt geldi. Lütfen tekrar deneyin.",
  en: "The server sent an unexpected response. Please try again.",
  de: "Unerwartete Antwort vom Server. Bitte erneut versuchen.",
});

const authHeader = (tokenType) => {
  try {
    const token = JSON.parse(localStorage.getItem(tokenType))?.token;
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch (e) {
    return {};
  }
};

// The API answers "not logged in" with HTTP 200 + status:false, so detect it by message.
const isAuthFailure = (data) => {
  if (!data || data.status !== false || typeof data.message !== "string") return false;
  return data.message.includes("Not logged in") || data.message.includes("Giriş yapılmamış");
};

const request = async (method, url, { body, params, tokenType, form } = {}) => {
  let requestUrl = url;
  if (params) {
    const u = new URL(url);
    // Drop undefined/null so they never reach the API as the string "undefined"
    const clean = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null)
    );
    u.search = new URLSearchParams(clean).toString();
    requestUrl = u;
  }

  const headers = { ...authHeader(tokenType) };
  let payload;
  if (form) {
    payload = body;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(requestUrl, { method, body: payload, headers });
  } catch (error) {
    console.error("[http] network error", method, url, error);
    return { status: false, networkError: true, message: NETWORK_MESSAGE };
  }

  let data;
  try {
    data = await response.json();
  } catch (error) {
    console.error("[http] non-JSON response", method, url, response.status);
    return { status: false, httpStatus: response.status, message: BAD_RESPONSE_MESSAGE };
  }

  if (tokenType && isAuthFailure(data)) {
    window.dispatchEvent(new CustomEvent("pala:auth-expired", { detail: { tokenType } }));
  }
  return data;
};

// A double click sends the same write twice; while the first identical
// request is still running, hand back its promise instead of a second POST.
const inFlight = new Map();
const once = (method, url, opts) => {
  if (opts.form) return request(method, url, opts);
  const key = `${method} ${url} ${opts.tokenType || ""} ${JSON.stringify(opts.body ?? opts.params ?? null)}`;
  if (inFlight.has(key)) return inFlight.get(key);
  const p = request(method, url, opts).finally(() => inFlight.delete(key));
  inFlight.set(key, p);
  return p;
};

const get = (url, params, tokenType) => request("GET", url, { params, tokenType });
const _delete = (url, params, tokenType) => once("DELETE", url, { params, tokenType });
const post = (url, body, tokenType) => once("POST", url, { body, tokenType });
const put = (url, body, tokenType) => once("PUT", url, { body, tokenType });
const patch = (url, body, tokenType) => once("PATCH", url, { body, tokenType });
const postFormData = (url, body, tokenType) =>
  request("POST", url, { body, tokenType, form: true });

export default {
  get,
  post,
  put,
  patch,
  delete: _delete,
  postFormData,
};
