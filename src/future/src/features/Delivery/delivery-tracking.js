/** Shared delivery workflow constants and validation helpers. */
export const DELIVERY_STATUSES = [
  "pending", "confirmed", "preparing", "ready_for_pickup",
  "picked_up", "in_transit", "out_for_delivery", "delivered",
  "failed", "cancelled", "returned",
];

const transitions = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready_for_pickup", "cancelled"],
  ready_for_pickup: ["picked_up", "cancelled"],
  picked_up: ["in_transit", "out_for_delivery", "failed"],
  in_transit: ["out_for_delivery", "failed"],
  out_for_delivery: ["delivered", "failed"],
  failed: ["out_for_delivery", "returned"],
  delivered: [],
  cancelled: [],
  returned: [],
};

export function canTransitionDelivery(from, to) {
  return Boolean(transitions[from]?.includes(to));
}

export function assertDeliveryTransition(from, to) {
  if (!canTransitionDelivery(from, to)) {
    throw new Error(`Transition de livraison non autorisée : ${from} → ${to}`);
  }
}

export function formatTrackingNumber(value) {
  return String(value || "").trim().toUpperCase();
}
