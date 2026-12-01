import {
  type AbandonedCart,
  type Channel,
  type ScoredCart,
  type ScoringWeights,
  DEFAULT_WEIGHTS,
} from "./types";

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function round(n: number, digits = 2): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

export function normalizeWeights(weights: ScoringWeights): ScoringWeights {
  const sum =
    weights.value + weights.recency + weights.sms + weights.history || 1;
  return {
    value: weights.value / sum,
    recency: weights.recency / sum,
    sms: weights.sms / sum,
    history: weights.history / sum,
  };
}

export function valueFactor(cartValue: number): number {
  // $300+ carts saturate; square-root softens mid-ticket skew.
  return clamp(Math.sqrt(cartValue / 300), 0, 1);
}

export function recencyFactor(hoursSinceAbandon: number): number {
  if (hoursSinceAbandon <= 6) return 1;
  if (hoursSinceAbandon <= 24) return 0.8;
  if (hoursSinceAbandon <= 48) return 0.55;
  if (hoursSinceAbandon <= 72) return 0.3;
  return 0.12;
}

export function smsFactor(smsReplied: boolean, smsSentCount: number): number {
  if (smsReplied) return 1;
  if (smsSentCount > 0) return 0.35;
  return 0.15;
}

export function historyFactor(
  priorOrders: number,
  priorRevenue: number,
): number {
  const orders = clamp(priorOrders / 5, 0, 1);
  const revenue = clamp(priorRevenue / 1000, 0, 1);
  return orders * 0.7 + revenue * 0.3;
}

export function recommendChannel(
  priorityScore: number,
  expectedValue: number,
  hoursSinceAbandon: number,
): Channel {
  if (hoursSinceAbandon > 96 && expectedValue < 50) return "email";
  if (priorityScore >= 70 && expectedValue >= 40) return "call";
  if (priorityScore >= 40 || expectedValue >= 25) return "sms";
  return "email";
}

function buildReasons(
  cart: AbandonedCart,
  factors: ScoredCart["factor_scores"],
): string[] {
  const reasons: string[] = [];

  if (factors.value >= 0.75) {
    reasons.push(`High cart value ($${cart.cart_value.toFixed(0)})`);
  } else if (factors.value >= 0.4) {
    reasons.push(`Solid cart value ($${cart.cart_value.toFixed(0)})`);
  } else {
    reasons.push(`Lower cart value ($${cart.cart_value.toFixed(0)})`);
  }

  if (factors.recency >= 0.8) {
    reasons.push(`Fresh abandon (${cart.hours_since_abandon}h ago)`);
  } else if (factors.recency >= 0.5) {
    reasons.push(`Still recoverable window (${cart.hours_since_abandon}h)`);
  } else {
    reasons.push(`Aging cart (${cart.hours_since_abandon}h since abandon)`);
  }

  if (cart.sms_replied) {
    reasons.push("Replied to prior SMS — high intent signal");
  } else if (cart.sms_sent_count > 0) {
    reasons.push("SMS sent with no reply — nurture via automation");
  } else {
    reasons.push("No SMS touch yet");
  }

  if (cart.prior_orders >= 2) {
    reasons.push(
      `Repeat buyer (${cart.prior_orders} prior orders, $${cart.prior_revenue.toFixed(0)} LTV)`,
    );
  } else if (cart.prior_orders === 1) {
    reasons.push("One prior purchase — warm prospect");
  } else {
    reasons.push("New customer — no purchase history");
  }

  return reasons;
}

export function scoreCart(
  cart: AbandonedCart,
  weights: ScoringWeights = DEFAULT_WEIGHTS,
): ScoredCart {
  const w = normalizeWeights(weights);
  const factor_scores = {
    value: valueFactor(cart.cart_value),
    recency: recencyFactor(cart.hours_since_abandon),
    sms: smsFactor(cart.sms_replied, cart.sms_sent_count),
    history: historyFactor(cart.prior_orders, cart.prior_revenue),
  };

  const weighted =
    factor_scores.value * w.value +
    factor_scores.recency * w.recency +
    factor_scores.sms * w.sms +
    factor_scores.history * w.history;

  const priority_score = round(100 * weighted, 1);
  const recovery_probability = round(clamp(0.05 + 0.55 * weighted, 0.05, 0.65), 4);
  const expected_value = round(cart.cart_value * recovery_probability, 2);
  const channel = recommendChannel(
    priority_score,
    expected_value,
    cart.hours_since_abandon,
  );

  return {
    ...cart,
    priority_score,
    expected_value,
    recovery_probability,
    channel,
    reasons: buildReasons(cart, factor_scores),
    factor_scores: {
      value: round(factor_scores.value, 3),
      recency: round(factor_scores.recency, 3),
      sms: round(factor_scores.sms, 3),
      history: round(factor_scores.history, 3),
    },
  };
}

export function scoreCarts(
  carts: AbandonedCart[],
  weights: ScoringWeights = DEFAULT_WEIGHTS,
): ScoredCart[] {
  return carts
    .map((cart) => scoreCart(cart, weights))
    .sort((a, b) => {
      if (b.expected_value !== a.expected_value) {
        return b.expected_value - a.expected_value;
      }
      return b.priority_score - a.priority_score;
    });
}

export const MINUTES_PER_CALL = 10;

export function summarizeSelection(carts: ScoredCart[]) {
  const totalEv = round(
    carts.reduce((sum, c) => sum + c.expected_value, 0),
    2,
  );
  const closerHours = round((carts.length * MINUTES_PER_CALL) / 60, 2);
  const evPerHour = closerHours > 0 ? round(totalEv / closerHours, 2) : 0;
  const callCount = carts.filter((c) => c.channel === "call").length;

  return {
    count: carts.length,
    callCount,
    totalEv,
    closerHours,
    evPerHour,
  };
}
