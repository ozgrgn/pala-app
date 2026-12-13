// Formatting helpers shared by the catalog design components.
import { get } from "svelte/store";
import { unitCatalog } from "./store";
import RestService from "./rest";

// German style for both languages: "32,20 €" (Turkish also uses a decimal comma).
const EUR = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });
export const formatPrice = (value) => EUR.format(Number(value) || 0);

// Price of `product` for the selected price group; null = not set / sold out.
export const priceFor = (product, membershipId) => {
  const entry = (product?.prices || []).find((p) => String(p?._id) === String(membershipId));
  const value = Number(entry?.price);
  return value > 0 ? value : null;
};

// Biggest packing unit of a product (e.g. Koli with 24 pieces), or null if it is sold per piece.
export const cartonOf = (product) =>
  (product?.units || [])
    .filter((u) => Number(u?.number) > 1)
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
