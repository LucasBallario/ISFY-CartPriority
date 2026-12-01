import { describe, expect, it } from "vitest";
import {
  recommendChannel,
  scoreCart,
  scoreCarts,
  summarizeSelection,
  valueFactor,
} from "./scoring";
import { SEED_CARTS } from "./seed-carts";
import { DEFAULT_WEIGHTS } from "./types";

describe("scoring helpers", () => {
  it("saturates value factor near $300", () => {
    expect(valueFactor(0)).toBe(0);
    expect(valueFactor(300)).toBe(1);
    expect(valueFactor(75)).toBeCloseTo(0.5, 2);
  });

  it("routes high-value fresh carts to call", () => {
    const scored = scoreCart(
      {
        id: "x",
        customer_name: "Test",
        cart_value: 500,
        hours_since_abandon: 3,
        sms_replied: true,
        sms_sent_count: 1,
        prior_orders: 4,
        prior_revenue: 900,
        product_category: "Beauty",
      },
      DEFAULT_WEIGHTS,
    );
    expect(scored.channel).toBe("call");
    expect(scored.priority_score).toBeGreaterThan(70);
    expect(scored.reasons.length).toBeGreaterThan(0);
  });

  it("routes stale low-EV carts to email", () => {
    expect(recommendChannel(30, 10, 120)).toBe("email");
  });

  it("sorts by expected value descending", () => {
    const ranked = scoreCarts(SEED_CARTS, DEFAULT_WEIGHTS);
    for (let i = 1; i < ranked.length; i += 1) {
      expect(ranked[i - 1].expected_value).toBeGreaterThanOrEqual(
        ranked[i].expected_value,
      );
    }
  });

  it("summarizes selection workload", () => {
    const ranked = scoreCarts(SEED_CARTS, DEFAULT_WEIGHTS).slice(0, 6);
    const summary = summarizeSelection(ranked);
    expect(summary.count).toBe(6);
    expect(summary.closerHours).toBe(1);
    expect(summary.totalEv).toBeGreaterThan(0);
  });
});
