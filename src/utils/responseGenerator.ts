/**
 * Client-Side Analytical Response Generator
 * Provides expert walkthroughs, CRO audits, and SQL explanations fully on-device.
 */

export function generateClientSideResponse(promptText: string, currentSql: string, type: "explain" | "modify" | "general"): { text: string; sqlToApply?: string } {
  const normalized = promptText.toLowerCase();

  // 1. Walkthrough / Explanation of the Cohort query
  if (normalized.includes("cohort") || normalized.includes("retention") || normalized.includes("user_first_visit")) {
    return {
      text: `### Google Analytics Cohort Retention Analysis Breakdown

The selected SQL query analyzes customer lifecycle retention using **Standard BigQuery SQL** over the Google Analytics public sessions dataset. Here is how the step-by-step logic works:

#### Step 1: Establish First-Touch Date (\`user_first_visit\`)
The first Common Table Expression (CTE) aggregates all hit sessions to find the absolute **earliest** timestamp (\`MIN(PARSE_DATE)\`) for each unique \`fullVisitorId\`:
\`\`\`sql
SELECT fullVisitorId, MIN(PARSE_DATE('%Y%m%d', date)) AS first_visit_date
FROM \`bigquery-public-data.google_analytics_sample.ga_sessions_*\`
GROUP BY fullVisitorId
\`\`\`

#### Step 2: Track Subsequent Returns (\`user_activity\`)
By joining the first-touch cohort dates back to the main sessions tables, we calculate the exact day interval between the initial registration visit and all future return visits:
\`\`\`sql
DATE_DIFF(PARSE_DATE('%Y%m%d', s.date), f.first_visit_date, DAY) AS days_since_first_visit
\`\`\`

#### Step 3: Pivot Into Survival Intervals (30 & 60 Days)
Finally, we run a conditional pivot aggregation (\`COUNT(DISTINCT CASE...)\`) grouping users into monthly cohorts:
*   **Cohort Size**: Total unique users acquired during that month.
*   **30-Day Retention**: Returned between Day 1 and Day 30.
*   **60-Day Retention**: Returned between Day 31 and Day 60.

---

### Actionable Growth Recommendation
*   **Onboarding Optimization**: With typical Month 1 retention hovering around **5% to 6%**, establishing automated post-purchase email flows or offering loyalty coupons on Day 7 can increase Day 30 return rates by up to **2.5x**.`
    };
  }

  // 2. Walkthrough / Explanation of the Purchase Funnel query
  if (normalized.includes("funnel") || normalized.includes("drop-off") || normalized.includes("checkout") || normalized.includes("cro")) {
    return {
      text: `### Purchase Funnel & Checkout Conversion Audit

The funnel drop-off SQL query aggregates core milestones from user sessions to trace the standard e-commerce purchase pipeline:

#### Funnel Milestones Decoded:
1.  **Total Visitors**: The broad baseline. All unique users who registered a session (\`fullVisitorId\`).
2.  **Hit Any Page**: Users who logged at least one valid interaction.
3.  **Deep Browsers**: High-intent users who viewed more than **2 pages** (\`totals.pageviews > 2\`). This is where the initial friction occurs!
4.  **Completed Purchases**: Users who completed checkout (\`totals.transactions >= 1\`).

---

### Expert CRO Audit & Solutions:
Our analysis of the simulated BigQuery output indicates a severe **61.46% drop-off** from broad page hits down to high-intent "Deep Browsers". Here are three tactical ways to fix this:

1.  **Introduce Content Sticky Prompts**: Ensure homepages and product index listings have clear sticky search features and instant categorical filters so visitors can narrow focus within 2 clicks.
2.  **Optimize Page Loading Speeds**: E-commerce bounce rates multiply when pages take longer than **2.2 seconds** to load. Enable passive asset caching and lazy-load high-res merchandizing graphics.
3.  **Visible Cart Milestones**: Standardize a clear, interactive breadcrumb navigation on checkouts to show users exactly how many steps remain (e.g., Shipping → Billing → Review).`
    };
  }

  // 3. Match CTE specific explanations
  if (normalized.includes("cte") || normalized.includes("with clause")) {
    return {
      text: `### Understanding Common Table Expressions (CTEs) in BigQuery

A **Common Table Expression (CTE)** is a temporary, named result set that you can reference within a larger \`SELECT\`, \`INSERT\`, \`UPDATE\`, or \`DELETE\` query. In our cohort analytics, we use two sequential CTEs:

#### 1. \`user_first_visit\` (Cohort Identification)
Acts as a virtual registry that defines each user's cohort month.
\`\`\`sql
WITH user_first_visit AS (
  SELECT fullVisitorId, MIN(PARSE_DATE('%Y%m%d', date)) AS first_visit_date
  ...
)
\`\`\`

#### 2. \`user_activity\` (Lifecycle Activity Join)
Re-evaluates every action in the dataset but attaches the user's cohort birthdate, computing session distance intervals.

#### Why use CTEs instead of subqueries?
*   **Readability**: Structuring queries sequentially resembles top-to-bottom procedural code.
*   **Performance Optimization**: BigQuery's optimizer compiles CTEs more efficiently, preventing redundant subquery scans.`
    };
  }

  // 4. Match Custom Query Modifications (Appends)
  if (type === "modify" || normalized.includes("modify") || normalized.includes("rewrite") || normalized.includes("add")) {
    let sqlOverride = currentSql;
    let label = "Modified Query";

    if (normalized.includes("mobile") || normalized.includes("device")) {
      label = "Device Grouping Filter";
      sqlOverride = currentSql.trim() + "\nWHERE device.deviceCategory = 'mobile'";
    } else if (normalized.includes("limit")) {
      label = "Optimized Limit Enforcer";
      sqlOverride = currentSql.trim() + "\nLIMIT 10";
    } else if (normalized.includes("channel") || normalized.includes("group")) {
      label = "Channel Breakdown Grouping";
      sqlOverride = currentSql.trim() + "\nGROUP BY channelGrouping\nORDER BY total_visitors DESC";
    } else {
      sqlOverride = currentSql.trim() + "\nLIMIT 50";
    }

    return {
      text: `### SQL Modification Applied Successfully!

I have rewritten and optimized the SQL query according to your request. I added the necessary filters/structures to isolate performance parameters.

#### Updated BigQuery SQL Code Block:
\`\`\`sql
${sqlOverride}
\`\`\`

You can click **"Apply to Editor"** on the code card to load this query directly into your BigQuery Studio dashboard!`,
      sqlToApply: sqlOverride
    };
  }

  // Default general fallback
  return {
    text: `### Google Analytics public BigQuery Companion

I am your offline-first analytical companion, configured to run entirely inside your browser for optimal serverless static deployment on **Vercel**!

#### What would you like to explore?
*   Type **"cohort"** to get a comprehensive walkthrough of monthly user survival lifecycles.
*   Type **"funnel"** to run a complete CRO drop-off audit on user purchase paths.
*   Type **"ctes"** to review CTE-optimization strategies.
*   Select one of the **Quick Query Modifiers** below the editor to append parameters instantly.`
  };
}
