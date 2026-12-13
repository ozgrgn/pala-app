import { writable } from "svelte/store";


const _user = localStorage.getItem("user") && localStorage.getItem("user") != "null"
  ? JSON.parse(localStorage.getItem("user"))
  : null
export const user = writable(_user);
user.subscribe((value) => {
  localStorage.setItem("user", JSON.stringify(value));
});

const _admin = localStorage.getItem("admin") && localStorage.getItem("admin") != "null"
  ? JSON.parse(localStorage.getItem("admin"))
  : null
export const admin = writable(_admin);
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



let salesItemsInStorage = localStorage.getItem("salesItems")
const _sales = salesItemsInStorage && salesItemsInStorage != "null"
  ? []
  : []
export const salesItems = writable(_sales);
// salesItems.subscribe((value) => {
//   localStorage.setItem("salesItems", null);
// });
// On logout or account switch, drop the previous customer's price group and cart
// so the next customer never sees stale prices.
let lastUserId = undefined;
user.subscribe((value) => {
  const id = value?.userId ?? null;
  if (lastUserId !== undefined && id !== lastUserId) {
    membership.set(null);
    salesItems.set([]);
  }
  lastUserId = id;
});
