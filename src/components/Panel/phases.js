import { statusOf } from "$services/orderStatus";

// One approval step; tone picks the pill colour
export const PHASES = [
  { step: "order", name: "Onay bekliyor", tone: "amber" },
  { step: "approved", name: "Onaylandı", tone: "green" },
  { step: "cancel", name: "İptal", tone: "red" },
];

// Old orders were saved without a phase (waiting) or with a former step (approved)
export const phaseOf = (tx) => PHASES.find((p) => p.step === statusOf(tx?.phase)) || PHASES[0];
