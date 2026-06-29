# Migration Plan: Core Migration from v1 to v2 & Scaffolding

This document maps out the migration of core files from `aeo-audit-tool-v1` to `aeo-audit-tool-v2` to support the split of **AI Visualize (Public)** and **AIOptimize (Dashboard)**, as per the UI/UX Specification.

---

## 🎯 1. Scope & Core Objectives
1. **Scaffolding Setup:** Transition frontend from Craco/React 18 to **React 19 + Vite + Tailwind CSS**.
2. **Backend Migration:** Migrate the entire backend (Express API, database models, Stripe webhooks, Resend mail, and AEO core analyzers).
3. **Core Scaffolding Migration:** Migrate Tailwind config, postcss config, and the root monorepo scripts.
4. **Outdated UI Cleanup:** Leave behind obsolete v1 UI pages (such as `LandingPage.jsx`) and replace the free tier UI flow with **AI Visualize**.
5. **Disaster Recovery & Guardrails:** Initialize Git in `v2` and baseline current files on `dev` before migration execution.

---

## 📂 2. File Migration Matrix

| Source Path (`v1`) | Target Path (`v2`) | Status / Migration Action |
| :--- | :--- | :--- |
| **Root Level** | | |
| `package.json` | `package.json` | Recreate monorepo root structure with `npm test` script routing. |
| `.gitignore` | `.gitignore` | Copy and update to ignore local `.env`, `node_modules`, build artifacts. |
| `.env.example` | `.env.example` | Copy and verify environment parity keys. |
| **Backend** | | |
| `backend/` | `backend/` | Copy entire directory (server.js, package.json, .gitignore, analyzers, models, middleware, routes, services, utils). |
| **Frontend Configs** | | |
| `frontend/tailwind.config.js` | `frontend/tailwind.config.js` | Copy unchanged to preserve brand colors (`primary-500`, `dark-950`), fonts, and glows. |
| `frontend/postcss.config.js` | `frontend/postcss.config.js` | Copy to support Tailwind processing. |
| `frontend/package.json` | `frontend/package.json` | **Adapt:** Upgrade dependencies to React 19, replace `craco`/`react-scripts` with `vite`, replace Jest tools with `vitest`. |
| `frontend/vitest.config.js` | `frontend/vitest.config.js` | Copy/adapt to run frontend tests using Vitest natively. |
| **Frontend Core & Scaffolding** | | |
| `frontend/src/index.css` | `frontend/src/index.css` | Copy Tailwind import directives. |
| `frontend/src/config/version.js` | `frontend/src/config/version.js` | Copy and update version to `2026.06.29.001` per Versioning Protocol. |
| `frontend/public/ai-context.md` | `frontend/public/ai-context.md` | Create/update to maintain "Mirror Parity" for LLM crawlers. |
| `frontend/public/index.html` | `frontend/index.html` | **Vite Standard:** Move to frontend root, add JSON-LD schema placeholder for "Schema Parity". |
| `frontend/src/index.js` | `frontend/src/main.jsx` | **Convert:** Standard Vite React 19 entry point with `createRoot`. |
| `frontend/src/App.js` | `frontend/src/App.jsx` | **Refactor:** Support routing for AI Visualize (Public Homepage) and AIOptimize (Auth Dashboard). |
| `frontend/src/components/` | `frontend/src/components/` | Migrate `AuthModal`, `BillingManagement`, `PricingModal`, `SubscriptionCheckoutModal`, `SubscriptionPlans`, `UserMenu`, and `VersionFooter`. |
| **Outdated Files (Leave Behind)** | | |
| `frontend/src/pages/LandingPage.jsx` | *Discarded* | Outdated v1 landing page (replaced by active AI Visualize homepage). |
| `frontend/src/pages/LandingPage.test.jsx` | *Discarded* | Outdated test suite. |
| `frontend/craco.config.js` | *Discarded* | Outdated webpack override configuration. |

---

## 🔍 3. Gap Analysis: "AI Visualize" vs "AIOptimize" Split

1. **AI Visualize (Public Homepage):**
   * **Role:** Free, unauthenticated crawler tool.
   * **Limits:** 5 crawls/day tracked via LocalStorage + Client IP.
   * **UI Elements:** Glowing full-width URL input, Waterfall scan animation feed, diagnostic workspace tabs (Extracted Markdown tab & Edge Diagnostics Bento Grid).
   * **Edge Diagnostics Checks:** WAF firewall status, X-Robots-Tag detection, /llms.txt existence.
2. **AIOptimize (Authenticated Dashboard):**
   * **Role:** Paid workspace with all 5 deep analyzers (robots.txt, markdown check, Technical Foundation, Content Structure, Page/Site E-E-A-T, and PDF reporting).
   * **CTA Upsell Bridge:** Anchored at the bottom of the Free crawler results to steer users to register and upgrade.

---

## 🧪 4. Test & Verification Plan

### Test Suites
* **Backend:** Keep Jest framework for API routes and analyzer unit tests.
* **Frontend:** Transition to Vitest for component rendering and hook validations.
* **Master Script:** Root package.json will run `"test": "npm test --prefix backend && npm test --prefix frontend"`.

### Regression Strategy
* **Analyzers:** Verify that the core calculation code for E-E-A-T, Robots.txt syntax parser, and HTML semantic parsers behaves identically to v1.
* **Stripe Integrations:** Ensure mock testing of subscriptions works without breaking.

---

## 🛡️ 5. Architectural Integrity Check

1. **Stripe Safety:** 
   * Verify that `backend/routes/webhooks.js` uses `stripe.webhooks.constructEvent` to validate signatures.
   * Ensure webhook events use database `Transaction` updates to prevent double processing or state corruption.
2. **Pathing Reliability:** 
   * Frontend-to-backend calls will proxy through Vite `server.proxy` or use environment-configured URLs. No hardcoded ports or endpoints.
3. **Schema Parity:** 
   * Ensure Mongo schemas in `backend/models` match the `mongodb-staging` definition exactly.
4. **Environment Variables:**
   * No new secrets introduced. Maintain `.env.example` file keys: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`, etc.

---

## 🛡️ 6. Disaster Recovery & Branch Strategy

Before execution, we will configure the git environment inside `aeo-audit-tool-v2`:
1. Run `git init`.
2. Stage and commit baseline files (`GEMINI.md` and `docs/`) to `main` as a clean rollback state.
3. Create and check out a new branch `dev`.
4. All migration file moves and edits will occur strictly on `dev`.

---

## 🏷️ 7. Version Tracking
* **Version Target:** `2026.06.29.001`
* **File Location:** `frontend/src/config/version.js`
