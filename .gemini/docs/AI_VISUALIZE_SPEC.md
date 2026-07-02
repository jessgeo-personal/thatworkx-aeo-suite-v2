# AI Visualize & AIOptimize (v2) - Master Development Specification

## 1. Project Architecture & Infrastructure
* **Repository:** `aeo-audit-tool-v2`
* **Deployment Pipeline:** Local `dev` branch -> manual push to `staging` -> auto-sync to DigitalOcean `aeo-stg.thatworkx.com` -> manual push to `main` -> auto-sync to DigitalOcean `aeo.thatworkx.com`.
* **The Dual-Product Split:** The system contains two distinct firewalled products under one domain:
    1. [cite_start]**AI Visualize (The Mirror):** A lightweight, frictionless reflection utility hosted on the public root domain[cite: 584].
    2. [cite_start]**AIOptimize (The Doctor):** A heavy, prescriptive optimization engine hosted on the authenticated dashboard[cite: 596].

## 2. AI Visualize: Core Features & Constraints (Phase 1 Build)
[cite_start]AI Visualize acts as the public homepage (`aeo.thatworkx.com`) to maximize discoverability[cite: 650]. 
* [cite_start]**Constraint:** It must use ZERO headless browsers and ZERO LLM API calls to keep server CPU overhead near $0[cite: 591, 594, 605].
* **Tab 1: "What AI-bots see"**
    * [cite_start]Fetches raw HTML and outputs stripped Markdown text cleanly separated by URL route[cite: 588].
    * [cite_start]**SPA Trap Mechanism:** If the DOM returns 0 bytes of static text (due to client-side rendering), output the exact warning: "⚠️ This page is too heavy to be loaded by AI."[cite: 589].
* **Tab 2: "Quick Status Check"**
    * [cite_start]A rudimentary dashboard showing binary (PASS/FAIL) checkboxes using only raw HTTP response headers[cite: 590, 591].
    * [cite_start]Flags must include: CDN/Edge Firewall Blocks, X-Robots-Tag Restrictive Directives, and `/llms.txt` Presence[cite: 592].
* [cite_start]**Export:** A local `.md` download button running entirely client-side[cite: 593].
* [cite_start]**The Inter-App Bridge:** At the bottom of the scan results, a prominent CTA reads "[ 👉 Diagnose Blocks & Optimize This Page with AIOptimize ]" which routes users to the authenticated dashboard[cite: 661].

## 3. Subscription & Monetization Matrix (Stripe Integration)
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

## 4. Immediate Antigravity CLI Tasks
1. **Migration:** Scaffold the `v2` directory using the Vite/React/Express stack. Migrate existing Stripe webhook logic and Tailwind configs from the `v1` repository.
2. **Public Routing:** Build the unauthenticated root route (`/`) as the AI Visualize scanning interface.
3. [cite_start]**Private Routing:** Scaffold the authenticated dashboard (`/dashboard/optimize`) for the AIOptimize workspace[cite: 653].
4. **Scanner Logic:** Implement the lightweight HTML fetcher and Markdown parser for AI Visualize (ensuring it strictly avoids Puppeteer/Playwright).