# User Behavior & Cohort Analytics UI

A React, Vite, and TypeScript portfolio interface for exploring cohort retention, purchase-funnel, and device analytics. It pairs BigQuery SQL examples with a browser-side dashboard and query editor.

## What is included

- BigQuery SQL templates for cohort retention, purchase funnels, and device comparisons in `src/data.ts`.
- Sample dashboard rows and chart data stored in the frontend source.
- A local query-editor experience and explanatory UI components.

## Data and execution

The dashboard uses bundled sample values. The repository does not include a live BigQuery client or credentials, and clicking through the UI does not run queries against Google Analytics or BigQuery. Use the SQL templates in a configured BigQuery project to reproduce analysis on the public Google Analytics sample dataset.

## Run locally

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Stack

React · TypeScript · Vite · Tailwind CSS · BigQuery SQL examples
