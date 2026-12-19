// Formatting helpers shared by the catalog design components.
import { get } from "svelte/store";
import { unitCatalog } from "./store";
import RestService from "./rest";

// German style for both languages: "32,20 €" (Turkish also uses a decimal comma).
const EUR = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });
export const formatPrice = (value) => EUR.format(Number(value) || 0);

// Price of `product` for the selected price group; null = not set / sold out.
export const priceFor = (product, membershipId) => {
  if (product?.outOfStock === true) return null;
  const entry = (product?.prices || []).find((p) => String(p?._id) === String(membershipId));
  const value = Number(entry?.price);
  return value > 0 ? value : null;
};

// Highest price over all groups when it is above the group's own price, else null.
// A shared catalog gets it as topPrice from the API; the admin builder has every price.
export const topPriceFor = (product, membershipId) => {
  const own = priceFor(product, membershipId);
  if (!own) return null;
  const top = Number.isFinite(Number(product?.topPrice))
    ? Number(product.topPrice)
    : Math.max(0, ...(product?.prices || []).map((p) => Number(p?.price)).filter(Number.isFinite));
  return top > own ? top : null;
};

// Biggest packing unit of a product (e.g. Koli with 24 pieces), or null if it is sold per piece.
// A unit switched off for the store is not printed either.
export const cartonOf = (product) =>
  (product?.units || [])
    .filter((u) => Number(u?.number) > 1 && u?.storeHidden !== true)
    .sort((a, b) => Number(b.number) - Number(a.number))[0] || null;

// Unit master data (for German unit names). Loaded once, shared with the store.
let loading = null;
export const ensureUnitCatalog = () => {
  if (Object.keys(get(unitCatalog)).length || loading) return loading;
  loading = RestService.getUnits().then((res) => {
    const map = {};
    (res?.units || []).forEach((u) => (map[u._id] = u));
    unitCatalog.set(map);
  });
  return loading;
};
