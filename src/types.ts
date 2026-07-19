export interface CohortRow {
  cohort_month: string;
  cohort_size: number;
  retained_30_days: number;
  retained_60_days: number;
}

export interface FunnelRow {
  total_visitors: number;
  hit_any_page: number;
  deep_browsers: number;
  completed_purchases: number;
  checkout_conversion_rate: number;
}

export interface FunnelStep {
  name: string;
  count: number;
  percentageOfTotal: number;
  dropOffRate: number;
  iconName: string;
  description: string;
}

export interface QueryTemplate {
  id: string;
  title: string;
  description: string;
  sql: string;
  type: "cohort" | "funnel" | "custom";
}

export interface QuerySchemaField {
  name: string;
  type: string;
}

export interface QueryStats {
  bytesProcessed: string;
  timeTaken: string;
  billingTier: number;
}

export interface QueryResult {
  type: "cohort" | "funnel" | "custom";
  schema: QuerySchemaField[];
  data: Record<string, any>[];
  queryStats: QueryStats;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
  suggestedPrompts?: string[];
}
