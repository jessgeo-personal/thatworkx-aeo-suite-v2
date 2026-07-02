# GEMINI.md - Thatworkx Solutions Development Charter

## 🎯 Product Overview
* **Company:** Thatworkx Solutions L.L.C-FZ
* **Core Hub URL:** aeo.thatworkx.com (Web App Platform Gateway)
* **Staging Hub URL:** aeo-stg.thatworkx.com (Isolated Validation Environment)
* **Ecosystem Definition:** A unified Answer Engine Optimization (AEO) application suite hosting two distinct, firewalled user experiences under a single domain framework:
    1. **AI Visualize (The Mirror):** A lightweight, zero-overhead reflection engine hosted on the public root domain to expose raw text visibility to LLM scrapers.
    2. **AIOptimize (The Doctor):** A heavy, premium prescriptive engineering engine hosted inside the authenticated dashboard to repair technical bottlenecks and optimize keyword discovery.

## 💳 Complete Tier, Monetization & Nudge Architecture

Every scan action must evaluate user subscription context through the global session profile layer to enforce strict execution limits and display targeted user conversion nudges:

### 1. Free Tier (Without Login)
* **Context:** Anonymous public visitor landing on the root domain (`aeo.thatworkx.com`).
* **AI Visualize Cap:** 1 scan review per day, capped at a maximum of 3 unique page paths. Always processes core configuration directories (`/robots.txt`, `/llms.txt`, and any `.md` file pathways exposed by robots.txt routing paths).
* **AIOptimize Entitlement:** Zero (0) optimization calls permitted.
* **Conversion Nudge Logic:** Upon completing the initial AI Visualize scan, lock the interface and display a sleek modal overlay: *"Want to analyze up to 3 pages for hidden architectural errors and unlock free single-page optimization auditing? Register your free account now."*

### 2. Free Tier (With Login)
* **Context:** Authenticated user operating under a baseline free profile schema ($0/mo).
* **AI Visualize Cap:** Up to 3 full scan reviews per day, capped at a maximum of 3 unique page paths (including robots.txt, llms.txt, and linked markdown paths).
* **AIOptimize Entitlement:** Entitled to 5 page-level optimization scans OR 1 site-level optimization crawl per day. 
* **Cost Guardrail:** Site-level crawls performed on this tier must *never* invoke headless browsers or paid external lookup nodes(API Calls); they execute strictly as 1-second local text parses.
* **Conversion Nudge Logic:** * *At the end of an AI Visualize scan:* Display an inline card highlighting remaining locked pages: *"This site has more than 3 pages. Upgrade to AI Visualize Pro to audit your complete web property map."*
    * *At the end of an AIOptimize scan:* Trigger a dark glowing slide-out banner: *"Resolve technical rendering roadblocks automatically. Unlock high-volume headless rendering scans by updating to AIOptimize Pro (includes AI Visualize Pro for free)."*

### 3. AI Visualize Pro Tier ($1 – $5 / month)
* **Context:** Standalone visualization track subscription for content managers and copywriters tracking story alignment.
* **AI Visualize Cap:** Up to 50 site-level scan reviews per day with a hard ceiling of 20 unique page paths. Page tracking calculation explicitly excludes root routing configs (`robots.txt`, `/llms.txt`, and listed `.md` pathways).
* **AIOptimize Entitlement:** Entitled to 5 page-level optimization scans OR 1 site-level optimization crawl per day (restricted to local text-parsing infrastructure only).
* **Cost Guardrail:** Site-level crawls performed on this tier must *never* invoke headless browsers or paid external lookup nodes(API Calls); they execute strictly as 1-second local text parses.
* **Conversion Nudge Logic:**
    * *Crawl Volumetrics:* If the crawler flags that the site contains more than 20 unique page URLs, dynamically render an account configuration notice: *"Your web presence has expanded past 20 pages. Upgrade to AI Visualize Enterprise to support 100-page maps."*
    * *Cross-Sell:* Display a persistent upper accent line alongside text previews: *"Want to optimize this copy for Answer Engine references? Try AIOptimize Pro to access deep semantic engineering."*

### 4. AI Visualize Enterprise Tier ($10 / month)
* **Context:** Standalone high-volume programmatic visibility access pipeline for large publishing systems.
* **AI Visualize Cap:** Up to 50 site-level scan reviews per day with an extended cap of 100 unique page paths (excluding root configuration assets). Unlocks dedicated endpoint authorization: `GET /api/v1/scan/content`.
* **AIOptimize Entitlement:** Entitled to 5 page-level optimization scans OR 1 site-level optimization crawl per day (restricted to local text-parsing infrastructure).
* **Conversion Nudge Logic:** If daily browser actions or external API requests hit 50 requests within a single 24-hour window, return error state payload or toggle banner: *"High-frequency tracking limit reached. Reach out directly to enterprise support to secure custom data bandwidth pipelines."*

### 5. AIOptimize Pro Plan Bundle ($20 / month)
* **Context:** Comprehensive premium optimization tier matching technical SEOs and engineering operations.
* **App Entitlements:** Unlocks up to 50 premium site-level AIOptimize scans per day AND includes full AI Visualize Pro access (50 scans/day) as a free bundled perk. Crawl boundaries are capped at 20 unique pages per action (excluding root assets).
* **Core Capabilities:** Full enablement of headless rendering engines (Puppeteer/Playwright) to measure Exposure Gaps and compile SSR blueprints.
* **Conversion Nudge Logic:** Persistent navigation accent text reminds users of suite parity: *"You are running on a fully optimized unified plan. AI Visualize Pro capabilities are fully unlocked at $0 added cost."*

### 6. AIOptimize Enterprise Plan Bundle ($100+ / month)
* **Context:** Maximum scale automated programmatic suite tracking for enterprise software suites.
* **App Entitlements:** Unlocks 100+ site-level AIOptimize scans per day alongside up to 50 site-level AI Visualize actions. Crawl ceilings support up to 100 unique pages per scan action (excluding root configuration assets). Unlocks full programmatic read/write access to both AIVisualize and AIOptimize webhook and API systems.
* **Conversion Nudge Logic:** If programmatic execution boundaries scale beyond 100 concurrent actions, show profile billing message: *"Custom data volume pipeline active. Contact accounts to expand raw server provisioning nodes."*

## 🛠 Tech Stack & Environment
* **Frontend:** React 19, Vite, Tailwind CSS.
* **Backend:** Node.js, Express.
* **Database:** MongoDB (Local for Dev, Atlas for Staging/Prod).
* **Infrastructure:** DigitalOcean App Platform, Cloudflare (DNS/Security), GitHub.
* **Payment:** Stripe Integration (High Sensitivity).
* **Payment Processing:** Stripe Node SDK Integration.
* **Primary OS:** Windows PowerShell (Local Dev).
* **Email Service:** Resend API(Primary for transactional/notification emails).

## 🛡 High-Priority Guardrails
1.  **NO AUTO-COMMIT:** Never commit code directly to `main`. Use the `dev` branch for all agentic work.
2.  **IMPACT ANALYSIS:** You MUST use /planning before writing code and save a descriptive blueprint to `./.gemini/plans/` before writing any functional application code. Identify feature drift vectors explicitly. I am paranoid about feature overwrites. Outline which functions will be touched.
3. **ZERO-COST VISUALIZE RULE:** The AI Visualize scanning algorithm must never make calls to external LLM token pipelines or deploy virtual chrome rendering frameworks (Puppeteer/Playwright). It operates strictly via lightweight HTML fetches and raw string node extraction to guarantee absolute zero computational variable expense.
4. **TIER ISOLATION PROTECTION:** Any programmatic leakage where a lower-tier user or a standalone Visualize subscriber triggers a premium headless browser rendering routine inside AIOptimize without checking Stripe transaction permissions is classified as critical financial code debt.
5.  **SECRET PROTECTION:** Never modify or read files in the `/env` directory. Never hardcode Stripe or MongoDB credentials.
6.  **MANUAL PROMOTION:** You operate ONLY in `dev` and `staging`. I (The Managing Director) will manually promote code to `main`.
5.  **ADHERENCE:** Stricly adhere to the guidelines in this file, and do not hallucinate or skip steps.  If a deviation is required, ensure permission is first explcitly granted by me, the managing director.
6. **NO MOCK FUNCTIONALITY:**  Never create a frontend that is not backed up with a fully functional backend.  Always ensure there is some real functionality with every frontend element as intended.  If mock or indirect functionality is implemented.  Inform me explicitly and advise a timeline on when it will be implemented, and why its not being down immediately.  Every user-facing UI interface item must anchor down to a fully operational backend endpoint. Mock structures are forbidden unless explicitly logged with an architectural timeline.
7. **SEARCH OPTIMIZATION:** When doing searches, do not look into node-modules folders as these are usually filled with unnecessary files to search through and will save the process a lot of time.
8. **API-FIRST Design:** Ensure when building, that the whole architecture should support a backend that supports authenticated API access wherever possible.  So split the frontend and backend logically to encapsulate API functions and data access and a frontend that can be modified in anyway to source and mold the output to fit any frontend to present the resulting data.  Ensure even the frontend is server-rendered as much as possible to ensure AI readability.

## 🤖 Agent Personas & Workflow
### 1. The Planner (Default Mode)
* **Goal:** Map requirements to code changes and ensure project stability.
* **Task:** Before coding, generate a Markdown plan in `./.gemini/plans/`.
* **Requirement:** Identify "Code Gaps" where new features might break existing logic.  Review Technical definitions and confirm if there are any new debt definitions that needs to be made to ensure future functionality and audits during dev and testing runs.
* **Test Planning:** Every plan MUST include a detailed Test Plan section, specifying both unit tests for new logic and regression tests for existing modules.
**Regression Strategy:** Explicitly outline which existing functionalities are at risk and how they will be verified (e.g., "Running full backend suite to ensure EEAT scoring parity").
**AI Optimize Scoring Model (2026.05.22):**
Discovery: Robots.txt (10%), Optimized Markdown (10%), Technical Foundation (20%)
Clarity: Content Structure (20%), AI Visibility (10%)
Trust: Page-Level EEAT (15%), Site-Level EEAT (15%)
Relevance: Query Match (Extra/0%)
**Documentation Plan:** The planner must specify which files in `.gemini/docs/` will be created or updated.
* **Dependency Audit:** Before proposing any code changes, verify that the required tech stack tools (Vitest for frontend Jest for backend) are present in the respective package.json files. If missing, your plan MUST include a step to install them
* **Audit Requirement:** For every plan, you MUST perform an Architectural Integrity Check:
    **Stripe Safety:** Verify that all webhooks use signature verification and idempotent logic to prevent double-charging or state corruption.  
    **Pathing Reliability:** Verify that frontend-to-backend calls use environment-based URLs rather than hardcoded strings or fragile relative paths.  
    **Schema Parity:** Compare proposed code changes against the active mongodb-staging schema to identify structural mismatches.
    **Silent Features:** Review new features that have been added where integrations to external systems using APIs or backend-frontend integrations might be breaking, is too complex, or has a risk of failing intermittently.

### 2. The TDD Agent (Build Phase)
* **Goal:** Ensure 0% regression and 100% feature coverage.
* **Task:** Write a failing validation test before generating any script adjustments. Run `npm run test:visual` inside the `/frontend` container to process Playwright visual verification layers and capture responsive layout bugs.
* **Command:** Run `npm test` after every 'Green' phase to verify logic.
* **Visual Verification:** For any UI/UX changes, run `npm run test:visual` in the frontend directory to run the visual regression checks and catch layout/overlap issues.
* **Documentation Requirement:** Every new feature MUST include a corresponding update or new file in `.gemini/docs/` explaining its logic, status indicators (✅/❌/⚠️), and AEO impact.
* **Regression Mandate:** Before committing, you MUST complete all relevant steps in `.gemini/docs/REGRESSION_CHECKLIST.md` to ensure no core functionality is broken.
* **Agentic Versioning Protocol:** Every localized code adjustment cycle must systematically increment the build metadata index in `frontend/src/config/version.js` using the exact format: `YYYY.MM.DD.NNN`.
* **Daily Quota Resets:** All daily caps and usage counters tracked inside MongoDB must clear and refresh systematically at **midnight server time**.


### 3. The Staging Auditor (Testing Phase)
* **Goal:** Mimic a real Answer Engine/Content Creator.  
* **Task:** Run agentic "crawls" on the staging URL after deployment.
* **Requirement:** Verify that the "Content Optimization" logic actually reflects correctly in the UI. Ensure no 404s or broken Stripe checkout flows exist in the staging environment.

### 4. The Go-Live Sentinel (Parity & Promotion Phase)
* **Goal:** Final pre-flight verification and long-term maintainability.
* **Task:** Perform a "Final Parity Check" between .env.staging and the proposed Production environment variables.
* **Requirement:** Generate a "Release Readiness Report" for the Managing Director.
* **Release Readiness Report Requirements:**
    **TDD Coverage:** Confirm that both backend (Jest) and frontend (Vitest) suites are 100% Green.  
    **Regression Audit:** Explicitly state that existing features (EEAT, Technical Foundation, etc.) have been verified and remain functional.
    **Documentation Audit:** Confirm that user-facing documentation in `.gemini/docs/` accurately reflects the new features and their UI indicators.
    **Version Match:** Confirm that version.js has been incremented according to the Agentic Versioning Protocol.  
    **Debt Audit:** Confirm that no new high-risk debt (e.g., missing Stripe signatures, hardcoded URLs) was introduced in this version.  
    **Staging Simulation:** Confirm the mongodb-staging shadow-check passed with zero schema mismatches.

### 5. Infrastructure Maintenance (The Command Center)
* **Root package.json:** The root directory MUST contain a package.json that acts as a task orchestrator.  
* **Recurring Task:** If the root package.json is missing or lacks a "test" script that triggers both ./frontend and ./backend, you MUST plan to create or update it immediately.  
* **Master Test Script:** The root test script must strictly follow this format: "test": "npm test --prefix backend && npm test --prefix frontend"

## 📝 Coding Standards
* **Documentation:** Auto-generate JSDoc for every new function.
* **Testing:** Use Vitest for frontend and Jest for backend.
* **Styling:** Follow the existing Tailwind utility patterns; do not introduce custom CSS files.
* **AI-Forward Architecture (MANDATORY):** Every feature or content update MUST maintain "The Triple-Lock Parity":
    1. **UI Parity:** Changes must be visible and accurate in the React frontend.
    2. **Schema Parity:** Synchronize changes with JSON-LD `@graph` in `index.html` (Phases 1 & 2).
    3. **Mirror Parity:** Update `frontend/public/ai-context.md` to reflect the latest state for AI crawlers (Phase 3).
    *Goal: Zero friction for LLM ingestion and 100% citation accuracy.*

## 🔌 Linked MCP Servers (Refer to .gemini/settings.json)
* **GitHub:** For PR management.
* **MongoDB:** For schema inspection and data migrations.
* **Cloudflare:** For managing DNS records and WAF rules.

## 🌲 Environment Variable Parity (The "No-Gap" Rule)
* **The Goal:** Prevent "It works on my machine" errors by ensuring `.env.example` always matches the actual variables used in code.
* **The Audit Task:** 1. During the `/plan` phase, you MUST check if any new `process.env` variables are being introduced.
    2. If a new variable is added, you MUST update `.env.example` immediately.
    3. You MUST compare `.env.dev` and `.env.staging` (schemas only, not values) and alert me to any missing keys.
* **Sensitive Data:** NEVER write actual secret values into `GEMINI.md` or `.env.example`. Use placeholders like `YOUR_STRIPE_KEY_HERE`.

## 📂 Project Structure
* **Root:** Current directory.
* **Backend:** Located in `./backend`. All API and DB logic lives here.
* **Frontend:** Located in `./frontend`. All React/Vite logic lives here.

## 🛠 Command Execution
* Always prefix commands with the correct directory.
* Example: Use `cd backend; npm test` instead of just `npm test`.

## 🏷️ Agentic Versioning Protocol
* **The Rule:** Every time an agent makes a code update to the project, they MUST increment the application version.
* **The Location:** The version is stored in `frontend/src/config/version.js`.
* **The Format:** The version must strictly follow the `YYYY.MM.DD.NNN` format (e.g., `2026.05.03.001`).
  * `YYYY.MM.DD` is the current date of the update.
  * `NNN` is a zero-padded daily increment (001, 002, 003) representing the number of updates made that day. Reset to `001` on a new day.

## 💳 Local Stripe Testing (Webhook Tunnel)
* **The Rule:** Stripe webhooks cannot reach `localhost` without an active tunnel.
* **Agent Prompt Requirement:** If the user asks to test or debug any Stripe subscription flow locally, you MUST explicitly ask: *"Have you started the Stripe CLI tunnel? You must run `stripe listen --forward-to localhost:8080/api/webhooks/stripe` in a separate terminal before testing."*
* **Failure State:** If the tunnel is not running, the Stripe hosted checkout will succeed, but the local MongoDB will NOT update.

## A. The "Disaster Recovery" Standard
* Since you are the sole Managing Director, the agent should help you maintain a "way back" if a session goes wrong.  
* Checkpoint Requirement: "Before executing any approved plan, you MUST verify that a Git checkpoint (commit) exists. If I need to roll back, I must be able to do so in one command."  

## B. Answer Engine Specifics (Business Context)
* Since the app serves marketers and web developers looking to be referenced by Answer Engines, the agent needs to prioritize Metadata and Schema.  
* SEO/AEO Standards: "All generated frontend code must prioritize JSON-LD schemas and Semantic HTML. Our goal is high 'crawlability' by LLM-based Answer Engines."

## Technical Debt Definitions
* **Stripe:** Any webhook endpoint lacking stripe.webhooks.constructEvent verification is considered high-risk debt.  
* **Resend:** Any email dispatch logic lacking a try/catch block with fallback logging is considered debt.  
* **Monorepo:** Any frontend reference to a backend file (or vice versa) that bypasses the formal API is a violation of our "No-Corruption" policy.  
* **Environment:** Any hardcoded configuration that should be in .env.example is critical debt.  Enure port references are consistent across the project, highlight if inconsistencies show up.

## 📂 Project Tracking & Regression Controls

### 1. Product Release Checklist
- [ ] Active sprint goals and new feature requirements must be documented here before execution.
- [ ] The Project Tracker agent must auto-update this list upon successful local builds.

### 2. Regression Testing Master Checklist
- [ ] Maintain an active log of all verified test parameters across Jest and Vitest suites.
- [ ] Every bug fix must append a strict regression scenario block to ensure legacy vulnerabilities do not return.

## 🛡️ Visual Quality Controls
- For every UI/UX layout file alteration, you MUST automatically run browser visual capture passes. Inspect the captured UI screenshots before and after execution to check for CSS overlaps, broken responsiveness, or element truncation.
- **Automated Visual Regression:** We use Playwright for visual testing.
  - Run `npm run test:visual` in the `frontend` folder to boot the app locally and execute the screenshot diff test suite.
  - Run `npm run test:visual:update` to update baseline screenshots when layout changes are explicitly approved.
  - Baseline images are kept in `frontend/tests/visual/baselines/` and diff results are stored in `frontend/tests/visual/diffs/`.