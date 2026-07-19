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

### Why are these images currently not showing on GitHub?
The image links below are **local file paths** designed to render images stored directly inside your repository's `/assets` folder. Since those files (e.g., `cohort-heatmap.png`) do not exist in the folder yet, GitHub shows them as broken image links or alt text.

To make them show up perfectly on your GitHub profile:
1. Open your live app in the browser.
2. Take a screenshot of each of the 4 tabs/views.
3. Save the screenshots using the **exact names** listed in the table below.
4. Place the saved image files inside the `assets/` folder of this project.
5. Push the changes to your GitHub repository!

| Screen / Feature | Preview Placeholder | File Path to Save |
| :--- | :--- | :--- |
| **Cohort Retention Heatmap** | `![Cohort Retention Heatmap](assets/cohort-heatmap.png)` | `assets/cohort-heatmap.png` |
| **Purchase Funnel Drop-off** | `![Purchase Funnel](assets/purchase-funnel.png)` | `assets/purchase-funnel.png` |
| **Acquisition & Devices** | `![Acquisition & Devices](assets/acquisition.png)` | `assets/acquisition.png` |
| **BigQuery Studio Playground** | `![BigQuery Playground](assets/playground.png)` | `assets/playground.png` |

*Note: Once you save your screen captures with the above filenames in the `assets/` folder, they will immediately display in this file on GitHub!*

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
