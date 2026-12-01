import { describe, expect, it } from "vitest";
import { calculateRoi, validateRoiInputs } from "./roi";
import { DEFAULT_ROI_INPUTS } from "./types";

describe("ROI calculator", () => {
  it("computes abandoned, recovered, commission, and net", () => {
    const [conservative, expected, optimistic] = calculateRoi(DEFAULT_ROI_INPUTS);

    expect(conservative.abandonedCarts).toBe(17500);
    expect(expected.recoveredOrders).toBe(1050);
    expect(expected.recoveredRevenue).toBe(89250);
    expect(expected.commission).toBe(17850);
    expect(expected.netToMerchant).toBe(71400);
    expect(optimistic.netToMerchant).toBeGreaterThan(expected.netToMerchant);
    expect(conservative.netToMerchant).toBeLessThan(expected.netToMerchant);
  });

  it("rejects invalid percentages", () => {
    const errors = validateRoiInputs({
      ...DEFAULT_ROI_INPUTS,
      abandonRate: 1.2,
      commissionRate: -0.1,
    });
    expect(errors.length).toBeGreaterThan(0);
  });
});
