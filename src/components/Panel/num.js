// Panel inputs accept "2,50" as well as "2.50"; empty means "not set" (null)
export const toNumber = (v) => {
  if (v === "" || v === null || v === undefined) return null;
  const n = Number(String(v).trim().replace(",", "."));
  return Number.isFinite(n) ? n : NaN;
};

export const isBadNumber = (v) => {
  const n = toNumber(v);
  return n !== null && (Number.isNaN(n) || n < 0);
};
