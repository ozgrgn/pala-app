// One approval step: an order waits for approval, is approved, or is cancelled.
// Older orders may carry the former steps (prepared, cargo, delivered); they count as approved.
const APPROVED = ["approved", "prepared", "cargo", "delivered"];

export const statusOf = (phase) =>
  phase === "cancel" ? "cancel" : APPROVED.includes(phase) ? "approved" : "order";

// Pill colour per status (store and panel share the pill classes)
export const STATUS_TONE = { order: "amber", approved: "green", cancel: "red" };
