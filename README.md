# 📊 User Behavior & Cohort Analytics Dashboard

A responsive, high-performance, and elegant interactive dashboard designed to analyze e-commerce and website engagement using standard **Google Analytics BigQuery Schema** (`google_analytics_sample.ga_sessions_*`). 

This application is fully client-side and pre-optimized to deploy instantly as a static app to **Vercel**, **GitHub Pages**, or **Netlify**.

---

## 🚀 Key Features

*   **📅 Cohort Retention Heatmap**: Interactive, beautifully shaded retention grid analyzing customer lifetime survival curves across monthly cohorts (e.g., initial registration vs. subsequent 30/60 day returns).
*   **📉 Purchase Funnel Drop-off**: A clear step-by-step conversion funnel visualizing standard e-commerce friction points:
    *   *Total Visitors* ➔ *Hit Any Page* ➔ *Deep Browsers (>2 Pageviews)* ➔ *Completed Purchases*.
*   **💻 BigQuery Studio Editor**: A syntax-highlighted SQL playground equipped with:
    *   Instant on-device query compiler.
    *   Preloaded analytical templates.
    *   Interactive client-side query appenders (Mobile Isolation, Optimization Limits, and Grouping metrics).
*   **🤖 Analytical Companion**: Responsive guides detailing standard conversion rate optimization (CRO) audits, SQL structures, and Common Table Expression (CTE) walkthroughs.

---

## 🖼️ Application Screenshots

### 1. Cohort Retention Heatmap
*(Insert your screenshot of the cohort survival heatmap grid here)*
> **Tip:** You can take a screenshot of the active **Cohort Retention** tab in your browser, name it `cohort-heatmap.png`, place it in an `assets/` folder in your repo, and reference it like this:
> `![Cohort Retention Heatmap](assets/cohort-heatmap.png)`

### 2. Purchase Funnel Drop-off
*(Insert your screenshot of the step-by-step conversion funnel here)*
> **Tip:** Take a screenshot of the **Purchase Funnel** chart showing the conversion drop-offs, name it `purchase-funnel.png`, and reference it here:
> `![Purchase Funnel](assets/purchase-funnel.png)`

### 3. BigQuery Studio Playground
*(Insert your screenshot of the SQL compiler running query modifiers)*
> **Tip:** Take a screenshot of the query playground running a customized query with the stats drawer open, and name it `playground.png`:
> `![BigQuery Playground](assets/playground.png)`

---

## 🛠️ Local Development & Deployment

This project was built with **React**, **Vite**, **TypeScript**, and styled with **Tailwind CSS**.

### 1. Installation

First, clone your exported repository, navigate to the folder, and install the dependencies:

```bash
npm install
```

### 2. Run Locally

Start the Vite development server locally:

```bash
npm run dev
```

The app will be available at `http://localhost:3000` (or `http://localhost:5173`).

### 3. Build & Production Ready

Generate the optimized production static files:

```bash
npm run build
```

This will output lightweight, static HTML/JS/CSS assets inside the `dist/` directory, ready to be hosted anywhere.

---

## ☁️ How to Deploy on Vercel

Since this app is fully optimized for static deployment, you can host it on Vercel in seconds:

1.  Push this codebase to your own **GitHub** account (see instructions below).
2.  Go to [Vercel](https://vercel.com) and sign in.
3.  Click **Add New** ➔ **Project**.
4.  Import your GitHub repository.
5.  Keep default build settings (Vite is auto-detected) and click **Deploy**!

---

## 💻 Tech Stack

*   **Framework**: [React 18](https://react.dev/) + [Vite](https://vitejs.dev/) + [TypeScript](https://www.typescriptlang.org/)
*   **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
*   **Icons**: [Lucide React](https://lucide.dev/)
*   **Charts**: Custom high-fidelity rendering with CSS Flex/Grid for 100% stable layouts on mobile.
