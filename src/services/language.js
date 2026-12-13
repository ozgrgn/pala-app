import { lang, unitCatalog } from "./store";
import { derived } from "svelte/store";
import LangJson from "../assets/lang.json";

// Languages offered in the language switcher.
export const SUPPORTED_LANGS = ["de", "tr"];

// Missing keys fall back to Turkish, then to the key itself, so a gap never breaks a page.
export const Translate = derived(lang, ($lang) => (key) => {
  return LangJson[$lang]?.[key] ?? LangJson.tr?.[key] ?? key;
});

// API messages are JSON strings like {"en": "...", "tr": "..."}; German falls back to English.
export const TranslateApiMessage = derived(lang, ($lang) => (stringifyData) => {
  try {
    const messages = JSON.parse(stringifyData);
    return messages[$lang] ?? messages.en ?? messages.tr ?? stringifyData;
  } catch (e) {
    return stringifyData;
  }
});

// Localized name for DB entities that carry an optional German name (categories, units, ...).
export const LocalizedName = derived(lang, ($lang) => (entity) => {
  if (!entity) return "";
  return ($lang === "de" && entity.nameDe) || entity.name || "";
});

// Display name of a unit by id, falling back to the snapshot name stored on the product/order.
export const LocalizedUnitName = derived([lang, unitCatalog], ([$lang, $units]) => (unitId, fallbackName) => {
  const unit = unitId ? $units[unitId] : null;
  if ($lang === "de" && unit?.nameDe) return unit.nameDe;
  return unit?.name || fallbackName || "";
});

// Human readable quantity of a cart / order line in the current language,
// e.g. "10 Koli (240 adet)" / "10 Karton (240 Stk.)" or "10 adet" / "10 Stk.".
// Old orders have no unitName/unitNumber saved: fall back to the total piece count.
export const FormatQuantity = derived([Translate, LocalizedUnitName], ([$t, $unitName]) => (item) => {
  if (!item) return "";
  const piece = $t("unit.piece");
  const pieces = Number(item.totalNumber) || 0;
  if (!item.unitName || !item.unitNumber || Number(item.unitNumber) === 1) {
    return `${pieces || item.quantity} ${piece}`;
  }
  return `${item.quantity} ${$unitName(item.unit, item.unitName)} (${pieces} ${piece})`;
});
