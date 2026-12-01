import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SEED_CARTS } from "./seed-carts";
import { scoreCarts } from "./scoring";
import {
  type AbandonedCart,
  type ScoredCart,
  type ScoringWeights,
  DEFAULT_WEIGHTS,
} from "./types";

export type ScoreSource = "supabase" | "local";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}

type RpcRow = AbandonedCart & {
  priority_score: number;
  expected_value: number;
  recovery_probability: number;
  channel: string;
  reasons: string[] | null;
  factor_value: number;
  factor_recency: number;
  factor_sms: number;
  factor_history: number;
};

function mapRpcRow(row: RpcRow): ScoredCart {
  return {
    id: row.id,
    customer_name: row.customer_name,
    cart_value: Number(row.cart_value),
    hours_since_abandon: Number(row.hours_since_abandon),
    sms_replied: Boolean(row.sms_replied),
    sms_sent_count: Number(row.sms_sent_count),
    prior_orders: Number(row.prior_orders),
    prior_revenue: Number(row.prior_revenue),
    product_category: row.product_category,
    priority_score: Number(row.priority_score),
    expected_value: Number(row.expected_value),
    recovery_probability: Number(row.recovery_probability),
    channel: row.channel as ScoredCart["channel"],
    reasons: row.reasons ?? [],
    factor_scores: {
      value: Number(row.factor_value),
      recency: Number(row.factor_recency),
      sms: Number(row.factor_sms),
      history: Number(row.factor_history),
    },
  };
}

export async function fetchScoredCarts(
  weights: ScoringWeights = DEFAULT_WEIGHTS,
): Promise<{ carts: ScoredCart[]; source: ScoreSource; error?: string }> {
  const client = getSupabaseBrowserClient();

  if (!client) {
    return { carts: scoreCarts(SEED_CARTS, weights), source: "local" };
  }

  const { data, error } = await client.rpc("score_carts", {
    weights,
  });

  if (error) {
    return {
      carts: scoreCarts(SEED_CARTS, weights),
      source: "local",
      error: error.message,
    };
  }

  const carts = ((data ?? []) as RpcRow[]).map(mapRpcRow);
  return { carts, source: "supabase" };
}
