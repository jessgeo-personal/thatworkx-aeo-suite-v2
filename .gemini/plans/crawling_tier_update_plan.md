# Plan: Increase Scan Crawl Ceilings & Implement Dynamic Frontend Filtering

## 🎯 Goal
Update AEO scanning behaviour such that:
1. **At least 20 pages are crawled and processed** by the backend for all tiers (including anonymous free and authenticated free).
2. **The frontend restricts the display** of these processed pages. Free users (without login, and with login) should only see details for up to 3 pages. Users on Pro+ tiers should see up to 20 pages, and Enterprise tiers up to 100 pages.
3. This fixes the hardcoded 3-page rendering limitation on the frontend visualizer tab.

---

## 🛠 Proposed Changes

### 1. Backend: Adjust Page Crawl Ceilings
**Target File:** [index.js](file:///D:/MyApps/aeo-audit-tool-v2/backend/analyzers/index.js)
* Update the page ceiling logic (lines 145–151) so that the minimum crawl ceiling is 20 for all free tiers (and Pro tiers), and 100 for Enterprise:
  ```javascript
  const subscriptionType = options.subscriptionType || 'free';
  let pageCeiling = 20; // Process at least 20 pages for everyone
  if (subscriptionType === 'visualize_enterprise' || subscriptionType === 'enterprise') {
    pageCeiling = 100;
  }
  ```

### 2. Frontend: Implement Dynamic Page Rendering and Filtering
**Target File:** [AIVisualize.jsx](file:///D:/MyApps/aeo-audit-tool-v2/frontend/src/pages/AIVisualize.jsx)
* Refactor `renderReconstructedMarkdown()` to dynamically loop through the crawled pages array instead of rendering only three hardcoded page blocks.
* Filter the displayed pages using `pageCeiling` based on the user's tier:
  * Free user: `pageCeiling = 3` (only render pages 1, 2, and 3).
  * Pro user: `pageCeiling = 20`.
  * Enterprise: `pageCeiling = 100`.
* Calculate locked pages based on any URLs in `results.detectedLinks` that are NOT inside the displayed slice of pages.

---

## ⚡ Impact & Risk Analysis
* **AEO Impact:** Increases factual audit coverage for free users.
* **Cost Impact:** Minimal, as the AI Visualize crawler utilizes lightweight Axios requests (zero headless browser usage).
* **Code Parity:** Backwards-compatible.

---

## 🧪 Test Plan
1. Run backend tests to ensure the updated analyzer crawl boundaries pass model validations.
2. Run frontend tests to verify layout rendering with dynamic page lists.
