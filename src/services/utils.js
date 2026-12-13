export function isDesktop() {
  try {
    if (
      /Android|webOS|iPhone|iPad|iPod|pocket|psp|kindle|avantgo|blazer|midori|Tablet|Palm|maemo|plucker|phone|BlackBerry|symbian|IEMobile|mobile|ZuneWP7|Windows Phone|Opera Mini/i.test(
        navigator.userAgent
      )
    ) {
      return false;
    }
    return true;
  } catch (e) {
    return true;
  }
}
export const params = (searchQueryString) => {
  return Object.fromEntries(
    new URLSearchParams(searchQueryString || window.location.search).entries()
  );
};
// Human readable quantity of a cart / order line, e.g. "10 Koli (240 adet)" or "10 adet".
// Old orders have no unitName/unitNumber saved: fall back to the total piece count.
export const formatQuantity = (item) => {
  if (!item) return "";
  const pieces = Number(item.totalNumber) || 0;
  if (!item.unitName || !item.unitNumber || Number(item.unitNumber) === 1) {
    return `${pieces || item.quantity} adet`;
  }
  return `${item.quantity} ${item.unitName} (${pieces} adet)`;
};

// Suggest a price group (membership) for a newly registered customer, based on the
// country code chosen at registration ("de", "nl", "at", ...). Used to preselect the
// group in the one-click approval dialog; the admin can always change it.
// Return the suggested membership object, or null to leave the selection empty.
//
// Price groups in the data today: "DE", "NL - BE ", "GB - FR - PL - AT"
// plus customer-specific groups ("Sama Food", "Bellahome", ...).
export const suggestMembership = (country, memberships) => {
  const code = String(country || "").trim().toUpperCase();
  if (!code || !Array.isArray(memberships)) return null;
  // Country groups are named after the countries they cover ("DE", "NL - BE", "GB - FR - PL - AT").
  // A group matches when one of its name parts is exactly the country code, so customer-specific
  // groups ("Sama Food", "Bellahome", ...) are never suggested. No match -> null (admin picks).
  return (
    memberships.find((m) =>
      String(m?.name || "")
        .split("-")
        .map((part) => part.trim().toUpperCase())
        .includes(code)
    ) || null
  );
};
