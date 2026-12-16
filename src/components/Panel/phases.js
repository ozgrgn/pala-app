// Order phases in workflow order; tone picks the pill colour
export const PHASES = [
  { step: "order", name: "Sipariş", tone: "blue" },
  { step: "prepared", name: "Hazırlanıyor", tone: "amber" },
  { step: "cargo", name: "Yola çıktı", tone: "violet" },
  { step: "delivered", name: "Teslim edildi", tone: "green" },
  { step: "cancel", name: "İptal", tone: "red" },
];

// Old orders were saved without a phase; they are new orders
export const phaseOf = (tx) => PHASES.find((p) => p.step === (tx?.phase || "order")) || PHASES[0];
