import {
  type RoiInputs,
  type RoiScenarioKey,
  type RoiScenarioResult,
} from "./types";

function round(n: number, digits = 2): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

export function validateRoiInputs(inputs: RoiInputs): string[] {
  const errors: string[] = [];

  if (inputs.monthlyTraffic < 0) errors.push("Monthly traffic cannot be negative.");
  if (inputs.abandonRate < 0 || inputs.abandonRate > 1) {
    errors.push("Abandon rate must be between 0% and 100%.");
  }
  if (inputs.averageTicket < 0) errors.push("Average ticket cannot be negative.");
  if (inputs.commissionRate < 0 || inputs.commissionRate > 1) {
    errors.push("Commission rate must be between 0% and 100%.");
  }

  for (const [label, rate] of [
    ["Conservative", inputs.conservativeRecoveryRate],
    ["Expected", inputs.expectedRecoveryRate],
    ["Optimistic", inputs.optimisticRecoveryRate],
  ] as const) {
    if (rate < 0 || rate > 1) {
      errors.push(`${label} recovery rate must be between 0% and 100%.`);
    }
  }

  return errors;
}

function scenario(
  key: RoiScenarioKey,
  label: string,
  recoveryRate: number,
  inputs: RoiInputs,
): RoiScenarioResult {
  const abandonedCarts = round(inputs.monthlyTraffic * inputs.abandonRate, 0);
  const recoveredOrders = round(abandonedCarts * recoveryRate, 1);
  const recoveredRevenue = round(recoveredOrders * inputs.averageTicket, 2);
  const commission = round(recoveredRevenue * inputs.commissionRate, 2);
  const netToMerchant = round(recoveredRevenue - commission, 2);

  return {
    key,
    label,
    recoveryRate,
    abandonedCarts,
    recoveredOrders,
    recoveredRevenue,
    commission,
    netToMerchant,
  };
}

export function calculateRoi(inputs: RoiInputs): RoiScenarioResult[] {
  return [
    scenario(
      "conservative",
      "Conservative",
      inputs.conservativeRecoveryRate,
      inputs,
    ),
    scenario("expected", "Expected", inputs.expectedRecoveryRate, inputs),
    scenario(
      "optimistic",
      "Optimistic",
      inputs.optimisticRecoveryRate,
      inputs,
    ),
  ];
}
