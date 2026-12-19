// Put an old order's lines back into the cart at today's prices.
// Used by the order history and the home page's "last order" strip.
import { get } from "svelte/store";
import { navigate } from "svelte-navigator";
import RestService from "$services/rest";
import ToastService from "$services/toast";
import { Translate } from "$services/language";
import { salesItems } from "$services/store";
import { refreshCart } from "$services/cart";

export const reorder = async (order) => {
  const t = get(Translate);
  const current = get(salesItems) || [];
  const fromOrder = (order?.salesItems || [])
    .filter((l) => l.product && l.unit && Number(l.quantity) > 0)
    .map((l) => ({ product: String(l.product?._id || l.product), unit: String(l.unit), quantity: Number(l.quantity) }));
  const merged = [...current.filter((c) => !fromOrder.some((l) => l.product === c.product)), ...fromOrder];
  salesItems.set(merged);
  const { dropped } = await refreshCart((id) => RestService.getProductById(id));
  if (dropped) ToastService.error(`${dropped} ${t("history.reorderDropped")}`);
  if (dropped < fromOrder.length) {
    ToastService.success(t("history.reorderDone"));
    navigate("/store/category/all");
  }
};
