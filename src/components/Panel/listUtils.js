// Keeps a list page's search, filters and page in the address bar, so a
// reload or coming back from an edit page lands on the same view.

const EMPTY = new Set(["", "undefined", "null"]);

export const readUrl = (defaults = {}) => {
  const q = new URLSearchParams(window.location.search);
  const out = { ...defaults };
  for (const key of Object.keys(defaults)) {
    const raw = q.get(key);
    if (raw === null || EMPTY.has(raw)) continue;
    const def = defaults[key];
    if (typeof def === "number") out[key] = Number(raw) || def;
    else if (raw === "true" || raw === "false") out[key] = raw === "true";
    else out[key] = raw;
  }
  return out;
};

// Query string of the values that differ from their defaults
export const toQuery = (state, defaults = {}) => {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(state)) {
    if (v === undefined || v === null || v === "" || v === defaults[k]) continue;
    q.set(k, String(v));
  }
  const s = q.toString();
  return s ? "?" + s : "";
};

export const writeUrl = (state, defaults = {}) => {
  const url = window.location.pathname + toQuery(state, defaults);
  if (url !== window.location.pathname + window.location.search) {
    window.history.replaceState(window.history.state, "", url);
  }
  try {
    sessionStorage.setItem("list:" + window.location.pathname, url);
  } catch (e) {
    // Private mode without storage: back links fall back to the plain list
  }
};

// Address of a list as it was last seen (search, filters, page), so an
// edit page's back link and post-save redirect land on the same view
export const listBack = (path) => {
  try {
    return sessionStorage.getItem("list:" + path) || path;
  } catch (e) {
    return path;
  }
};

// Case- and Turkish-letter-insensitive "contains" over several fields
const fold = (s) => String(s ?? "").toLocaleLowerCase("tr");
export const matches = (term, ...fields) => {
  const t = fold(term).trim();
  return !t || fields.some((f) => fold(f).includes(t));
};

// Tümü / Aktif / Pasif options with counts for a loaded list
export const statusOptions = (items = [], key = "isActive") => [
  { label: "Tümü", value: undefined, count: items.length },
  { label: "Aktif", value: true, count: items.filter((i) => i[key]).length },
  { label: "Pasif", value: false, count: items.filter((i) => !i[key]).length },
];
