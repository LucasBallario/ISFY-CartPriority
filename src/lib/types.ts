export type Channel = "call" | "sms" | "email";

export type ScoringWeights = {
  value: number;
  recency: number;
  sms: number;
  history: number;
};

export type AbandonedCart = {
  id: string;
  customer_name: string;
  cart_value: number;
  hours_since_abandon: number;
  sms_replied: boolean;
  sms_sent_count: number;
  prior_orders: number;
  prior_revenue: number;
  product_category: string;
};

export type ScoredCart = AbandonedCart & {
  priority_score: number;
  expected_value: number;
  recovery_probability: number;
  channel: Channel;
  reasons: string[];
  factor_scores: {
    value: number;
    recency: number;
    sms: number;
    history: number;
  };
};

export type RoiInputs = {
  monthlyTraffic: number;
  abandonRate: number;
  averageTicket: number;
  commissionRate: number;
  conservativeRecoveryRate: number;
  expectedRecoveryRate: number;
  optimisticRecoveryRate: number;
};

export type RoiScenarioKey = "conservative" | "expected" | "optimistic";

export type RoiScenarioResult = {
  key: RoiScenarioKey;
  label: string;
  recoveryRate: number;
  abandonedCarts: number;
  recoveredOrders: number;
  recoveredRevenue: number;
  commission: number;
  netToMerchant: number;
};

export const DEFAULT_WEIGHTS: ScoringWeights = {
  value: 0.35,
  recency: 0.25,
  sms: 0.25,
  history: 0.15,
};

export const DEFAULT_ROI_INPUTS: RoiInputs = {
  monthlyTraffic: 25000,
  abandonRate: 0.7,
  averageTicket: 85,
  commissionRate: 0.2,
  conservativeRecoveryRate: 0.03,
  expectedRecoveryRate: 0.06,
  optimisticRecoveryRate: 0.1,
};
