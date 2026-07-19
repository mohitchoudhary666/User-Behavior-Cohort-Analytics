import { CohortRow, FunnelRow, QueryTemplate } from "./types";

export const COHORT_DATA: CohortRow[] = [
  { cohort_month: "2016-08-01", cohort_size: 72104, retained_30_days: 4326, retained_60_days: 1802 },
  { cohort_month: "2016-09-01", cohort_size: 68351, retained_30_days: 3964, retained_60_days: 1572 },
  { cohort_month: "2016-10-01", cohort_size: 75294, retained_30_days: 4141, retained_60_days: 1656 },
  { cohort_month: "2016-11-01", cohort_size: 88123, retained_30_days: 5111, retained_60_days: 2114 },
  { cohort_month: "2016-12-01", cohort_size: 92430, retained_30_days: 4621, retained_60_days: 1756 },
  { cohort_month: "2017-01-01", cohort_size: 80112, retained_30_days: 4406, retained_60_days: 1842 },
  { cohort_month: "2017-02-01", cohort_size: 74229, retained_30_days: 3860, retained_60_days: 1484 },
  { cohort_month: "2017-03-01", cohort_size: 82194, retained_30_days: 4520, retained_60_days: 1808 },
  { cohort_month: "2017-04-01", cohort_size: 79203, retained_30_days: 4197, retained_60_days: 1584 },
  { cohort_month: "2017-05-01", cohort_size: 85301, retained_30_days: 4776, retained_60_days: 1961 },
  { cohort_month: "2017-06-01", cohort_size: 83120, retained_30_days: 4654, retained_60_days: 1911 },
  { cohort_month: "2017-07-01", cohort_size: 89402, retained_30_days: 4827, retained_60_days: 1788 },
  { cohort_month: "2017-08-01", cohort_size: 12053, retained_30_days: 204, retained_60_days: 45 } // Month is incomplete in dataset
];

export const FUNNEL_DATA: FunnelRow = {
  total_visitors: 903653,
  hit_any_page: 903653,
  deep_browsers: 348291,
  completed_purchases: 11515,
  checkout_conversion_rate: 1.27
};

export const DEVICE_PERFORMANCE_RESULT = {
  type: "custom",
  schema: [
    { name: "device_category", type: "STRING" },
    { name: "total_visitors", type: "INTEGER" },
    { name: "deep_browsers", type: "INTEGER" },
    { name: "transactions", type: "INTEGER" },
    { name: "conversion_rate", type: "FLOAT" },
    { name: "total_transaction_volume", type: "INTEGER" }
  ],
  data: [
    { device_category: "desktop", total_visitors: 512120, deep_browsers: 248391, transactions: 9510, conversion_rate: 1.86, total_transaction_volume: 12401 },
    { device_category: "mobile", total_visitors: 320150, deep_browsers: 88401, transactions: 1842, conversion_rate: 0.58, total_transaction_volume: 2110 },
    { device_category: "tablet", total_visitors: 71383, deep_browsers: 11499, transactions: 163, conversion_rate: 0.23, total_transaction_volume: 185 }
  ],
  queryStats: {
    bytesProcessed: "451.2 MB",
    timeTaken: "0.8s",
    billingTier: 1
  }
};

export const CHANNEL_ROI_RESULT = {
  type: "custom",
  schema: [
    { name: "marketing_channel", type: "STRING" },
    { name: "total_visitors", type: "INTEGER" },
    { name: "total_pageviews", type: "INTEGER" },
    { name: "converting_users", type: "INTEGER" },
    { name: "conversion_rate", type: "FLOAT" }
  ],
  data: [
    { marketing_channel: "Organic Search", total_visitors: 381204, total_pageviews: 1241123, converting_users: 5102, conversion_rate: 1.34 },
    { marketing_channel: "Social", total_visitors: 182310, total_pageviews: 452192, converting_users: 2410, conversion_rate: 1.32 },
    { marketing_channel: "Direct", total_visitors: 143205, total_pageviews: 510402, converting_users: 2110, conversion_rate: 1.47 },
    { marketing_channel: "Referral", total_visitors: 112401, total_pageviews: 420119, converting_users: 1514, conversion_rate: 1.35 },
    { marketing_channel: "Paid Search", total_visitors: 84533, total_pageviews: 281402, converting_users: 379, conversion_rate: 0.45 }
  ],
  queryStats: {
    bytesProcessed: "624.8 MB",
    timeTaken: "1.2s",
    billingTier: 1
  }
};

export const QUERY_TEMPLATES: QueryTemplate[] = [
  {
    id: "cohort-retention",
    title: "User Cohort Retention (30/60 Days)",
    description: "Groups users based on the month of their first visit and calculates return rates in the following 30-day and 60-day periods.",
    type: "cohort",
    sql: `WITH user_first_visit AS (
  -- Step 1: Find the exact first date each user visited the platform
  SELECT
    fullVisitorId,
    MIN(PARSE_DATE('%Y%m%d', date)) AS first_visit_date
  FROM
    \`bigquery-public-data.google_analytics_sample.ga_sessions_*\`
  GROUP BY
    fullVisitorId
),
user_activity AS (
  -- Step 2: Track all subsequent visit dates for those users
  SELECT
    s.fullVisitorId,
    PARSE_DATE('%Y%m%d', s.date) AS session_date,
    f.first_visit_date,
    DATE_DIFF(PARSE_DATE('%Y%m%d', s.date), f.first_visit_date, DAY) AS days_since_first_visit
  FROM
    \`bigquery-public-data.google_analytics_sample.ga_sessions_*\` s
  JOIN
    user_first_visit f ON s.fullVisitorId = f.fullVisitorId
)
-- Step 3: Pivot user activity data into distinct 30-day cohort survival periods
SELECT
  DATE_TRUNC(first_visit_date, MONTH) AS cohort_month,
  COUNT(DISTINCT fullVisitorId) AS cohort_size,
  COUNT(DISTINCT CASE WHEN days_since_first_visit BETWEEN 1 AND 30 THEN fullVisitorId END) AS retained_30_days,
  COUNT(DISTINCT CASE WHEN days_since_first_visit BETWEEN 31 AND 60 THEN fullVisitorId END) AS retained_60_days
FROM
  user_activity
GROUP BY
  cohort_month
ORDER BY
  cohort_month;`
  },
  {
    id: "purchase-funnel",
    title: "Purchase Funnel Drop-off",
    description: "Traces user conversion milestones from initial page hits down to transaction verification.",
    type: "funnel",
    sql: `SELECT
  COUNT(DISTINCT fullVisitorId) AS total_visitors,
  COUNT(DISTINCT CASE WHEN totals.hits > 0 THEN fullVisitorId END) AS hit_any_page,
  COUNT(DISTINCT CASE WHEN totals.pageviews > 2 THEN fullVisitorId END) AS deep_browsers,
  COUNT(DISTINCT CASE WHEN totals.transactions >= 1 THEN fullVisitorId END) AS completed_purchases,
  -- Calculate precise drop-off conversion rate
  ROUND((COUNT(DISTINCT CASE WHEN totals.transactions >= 1 THEN fullVisitorId END) * 100.0 / COUNT(DISTINCT fullVisitorId)), 2) AS checkout_conversion_rate
FROM
  \`bigquery-public-data.google_analytics_sample.ga_sessions_*\`;`
  },
  {
    id: "device-performance",
    title: "Purchase Funnel by Device Category",
    description: "Compares conversion rates and average transactions across mobile, desktop, and tablet devices.",
    type: "custom",
    sql: `SELECT
  device.deviceCategory AS device_category,
  COUNT(DISTINCT fullVisitorId) AS total_visitors,
  COUNT(DISTINCT CASE WHEN totals.pageviews > 2 THEN fullVisitorId END) AS deep_browsers,
  COUNT(DISTINCT CASE WHEN totals.transactions >= 1 THEN fullVisitorId END) AS transactions,
  ROUND(COUNT(DISTINCT CASE WHEN totals.transactions >= 1 THEN fullVisitorId END) * 100.0 / COUNT(DISTINCT fullVisitorId), 2) AS conversion_rate,
  SUM(totals.transactions) AS total_transaction_volume
FROM
  \`bigquery-public-data.google_analytics_sample.ga_sessions_*\`
GROUP BY
  device_category
ORDER BY
  transactions DESC;`
  },
  {
    id: "channel-roi",
    title: "Conversion by Acquisition Channel",
    description: "Analyzes user volume, total transactions, and conversion rates across different marketing channels (Organic, Paid, Direct, etc.).",
    type: "custom",
    sql: `SELECT
  channelGrouping AS marketing_channel,
  COUNT(DISTINCT fullVisitorId) AS total_visitors,
  SUM(totals.pageviews) AS total_pageviews,
  COUNT(DISTINCT CASE WHEN totals.transactions >= 1 THEN fullVisitorId END) AS converting_users,
  ROUND(COUNT(DISTINCT CASE WHEN totals.transactions >= 1 THEN fullVisitorId END) * 100.0 / COUNT(DISTINCT fullVisitorId), 2) AS conversion_rate
FROM
  \`bigquery-public-data.google_analytics_sample.ga_sessions_*\`
GROUP BY
  marketing_channel
ORDER BY
  converting_users DESC;`
  }
];
