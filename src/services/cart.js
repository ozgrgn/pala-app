// Store cart helpers. A cart line mirrors what the API expects in salesItems;
// the server rebuilds every line from the DB and only checks the totals.
import { get } from "svelte/store";
import { salesItems } from "./store";

// "Adet" is the base unit; every price is per piece
export const PIECE_UNIT_ID = "63bb0c70f638ea468ffd4942";

const round2 = (n) => Math.round(n * 100) / 100;

// 1.234,50 € in both store languages (German and Turkish use the same format)
export const money = (n) =>
  (Number(n) || 0).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";

// For a customer the API returns only their own group's price.
// A product marked out of stock has no price to order with.
export const priceOf = (product) => {
  if (product?.outOfStock === true) return 0;
  const p = (product?.prices || []).find((x) => Number(x?.price) > 0);
  return p ? Number(p.price) : 0;
};

// Sold out: marked out of stock, or no price (empty or 0) in the customer's group
export const isSoldOut = (product) => !priceOf(product);

// The highest price over all groups, shown struck through when it is above the
// customer's own price (topPrice comes from the API, see product/priceScope.js)
export const topPriceOf = (product) => {
  const own = priceOf(product);
  const top = Number(product?.topPrice);
  return own && Number.isFinite(top) && top > own ? top : 0;
};

// Units the product can be ordered in: those with a piece count that are not
// switched off for the store. A pack of 1 is the same as "Adet", so it is not offered.
export const orderUnits = (product) =>
  (product?.units || []).filter(
    (u) =>
      Number(u?.number) > 0 &&
      u?.storeHidden !== true &&
      (u?._id == PIECE_UNIT_ID || Number(u.number) > 1)
  );

export const defaultUnit = (product) => {
  const units = orderUnits(product);
  return units.find((u) => u._id == product?.unit) || units[0] || null;
};

export const buildLine = (product, unit, quantity) => {
  const price = priceOf(product);
  const unitNumber = Number(unit.number) || 1;
  return {
    product: product._id,
    productNo: product.no,
    productName: product.name,
    productNameTr: product.nameTr || undefined,
    cat: product.cat?._id || product.cat,
    image: firstImage(product),
    quantity,
    price,
    unit: unit._id,
    unitName: unit.name,
    unitNumber,
    totalNumber: quantity * unitNumber,
    total: round2(quantity * unitNumber * price),
  };
};

export const firstImage = (product) =>
  [...(product?.images || [])]
    .filter((i) => i?.image)
    .sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99))[0]?.image || null;

export const lineOf = (items, productId) => (items || []).find((i) => i.product === productId);

// Set the quantity of a product in the cart; 0 removes it. Keeps the line's place.
export const setLine = (product, unit, quantity) => {
  const q = Math.max(0, Math.floor(Number(quantity) || 0));
  salesItems.update((items) => {
    const list = Array.isArray(items) ? items : [];
    const idx = list.findIndex((i) => i.product === product._id);
    if (!q || !unit || !priceOf(product)) return list.filter((i) => i.product !== product._id);
    const line = buildLine(product, unit, q);
    if (idx < 0) return [...list, line];
    const copy = [...list];
    copy[idx] = line;
    return copy;
  });
};

// Change a cart line's quantity in place, keeping its unit and price; 0 removes it
export const setLineQuantity = (productId, quantity) => {
  const q = Math.max(0, Math.floor(Number(quantity) || 0));
  salesItems.update((items) =>
    (items || []).flatMap((l) => {
      if (l.product !== productId) return [l];
      if (!q) return [];
      const unitNumber = Number(l.unitNumber) || 1;
      return [{ ...l, quantity: q, totalNumber: q * unitNumber, total: round2(q * unitNumber * Number(l.price)) }];
    })
  );
};

export const removeLine = (productId) =>
  salesItems.update((items) => (items || []).filter((i) => i.product !== productId));

export const clearCart = () => salesItems.set([]);

// Germany pays 19 % VAT; other countries are invoiced without it
export const vatRate = (customer) => (customer?.country === "de" ? 0.19 : 0);
export const cartTotals = (items, customer) => {
  const net = round2((items || []).reduce((a, b) => a + (Number(b?.total) || 0), 0));
  const kdv = Number((net * vatRate(customer)).toFixed(2));
  return { net, kdv, gross: round2(net + kdv), count: (items || []).length };
};

// Re-price saved lines from the server: a price or unit may have changed since
// the cart was saved. Lines whose product is gone or has no price are dropped;
// on a network error the old line is kept.
export const refreshCart = async (fetchProduct) => {
  const items = get(salesItems) || [];
  if (!items.length) return { dropped: 0 };
  let dropped = 0;
  const fresh = await Promise.all(
    items.map(async (line) => {
      const res = await fetchProduct(line.product);
      if (res?.networkError) return line;
      const p = res?.product;
      const unit = orderUnits(p).find((u) => u._id == line.unit);
      if (!res?.status || !p || p.isActive === false || !unit || !priceOf(p)) {
        dropped++;
        return null;
      }
      return buildLine(p, unit, line.quantity);
    })
  );
  // Keep changes the customer made while the refresh was running
  const now = get(salesItems) || [];
  const byId = Object.fromEntries(fresh.filter(Boolean).map((l) => [l.product, l]));
  salesItems.set(
    now
      .map((l) => {
        const was = items.find((i) => i.product === l.product);
        if (was && was.quantity === l.quantity && was.unit === l.unit) return byId[l.product] || null;
        return l;
      })
      .filter(Boolean)
  );
  return { dropped };
};
