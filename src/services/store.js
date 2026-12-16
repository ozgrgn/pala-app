import { writable } from "svelte/store";

// "Remember me": a remembered login lasts REMEMBER_DAYS; otherwise it ends when the
// browser is closed. A session cookie marks the browser session (shared by all tabs,
// cleared on browser exit). Logins saved before this existed carry no flag and are kept.
const REMEMBER_DAYS = 30;
const liveCookie = (key) => `pala_${key}_session=1`;

const restoreLogin = (key) => {
  const raw = localStorage.getItem(key);
  const value = raw && raw !== "null" ? JSON.parse(raw) : null;
  if (!value || value.remember === undefined) return value;
  const alive = value.remember
    ? value.rememberUntil > Date.now()
    : document.cookie.split("; ").includes(liveCookie(key));
  if (alive) return value;
  localStorage.removeItem(key);
  return null;
};

// Fields to merge into a fresh login, e.g. admin.set({ ...data, ...loginLifetime("admin", remember) }).
export const loginLifetime = (key, remember) => {
  if (remember) return { remember: true, rememberUntil: Date.now() + REMEMBER_DAYS * 864e5 };
  document.cookie = `${liveCookie(key)}; path=/; SameSite=Lax`;
  return { remember: false };
};

export const user = writable(restoreLogin("user"));
user.subscribe((value) => {
  localStorage.setItem("user", JSON.stringify(value));
});

export const admin = writable(restoreLogin("admin"));
admin.subscribe((value) => {
  localStorage.setItem("admin", JSON.stringify(value));
});

// Saved choice first; otherwise Turkish browsers get Turkish, everyone else German.
const _savedLang = localStorage.getItem("lang");
const _lang = ["de", "tr"].includes(_savedLang)
  ? _savedLang
  : String(navigator.language || navigator.userLanguage || "").toLowerCase().startsWith("tr")
  ? "tr"
  : "de";

document.documentElement.setAttribute("lang", _lang);
export const lang = writable(_lang);
lang.subscribe((value) => {
  localStorage.setItem("lang", value);
  document.documentElement.setAttribute("lang", value);

});

export const toast = writable({});
export const langs = writable(0);
export const cats = writable(null);
export const search = writable(null);
export const general = writable(0)
export const translate = writable(0)
export const treatments = writable(0)
export const modal = writable(null);
export const desktopDrawer = writable(true);
export const panelDrawer = writable(true);
export const campaign = writable(false);
export const activePage = writable(null);
export const membership = writable(null);
// Unit master data keyed by id; product.units only hold a name snapshot, so the
// translated name (nameDe) is looked up here.
export const unitCatalog = writable({});
export const activeCatalogPage = writable(null);
export const refreshCatalogSide= writable(false);



// The cart is kept per customer in localStorage, so a reload or a closed tab
// does not lose it. Prices are refreshed from the server when the store opens.
const cartKey = (userId) => (userId ? `cart:${userId}` : null);
const readCart = (userId) => {
  try {
    const raw = cartKey(userId) && localStorage.getItem(cartKey(userId));
    const items = raw ? JSON.parse(raw) : [];
    return Array.isArray(items) ? items : [];
  } catch (e) {
    return [];
  }
};
let cartUserId = null;
user.subscribe((value) => (cartUserId = value?.userId ?? null))();
localStorage.removeItem("salesItems");
export const salesItems = writable(readCart(cartUserId));
salesItems.subscribe((items) => {
  const key = cartKey(cartUserId);
  if (key) localStorage.setItem(key, JSON.stringify(items || []));
});
// On logout or account switch, drop the previous customer's price group and
// load the next customer's own cart, so nobody sees another customer's data.
let lastUserId = undefined;
user.subscribe((value) => {
  const id = value?.userId ?? null;
  if (lastUserId !== undefined && id !== lastUserId) {
    membership.set(null);
    cartUserId = id;
    salesItems.set(readCart(id));
  }
  cartUserId = id;
  lastUserId = id;
});
