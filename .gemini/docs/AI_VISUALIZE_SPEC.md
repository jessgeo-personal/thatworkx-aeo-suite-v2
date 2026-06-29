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
[cite_start]The unified backend must support the following tier logic[cite: 695]:
* [cite_start]**Free Account ($0/mo):** 1-time full site AI Visualize scan + ongoing single page-level AIOptimize diagnostics[cite: 696].
* [cite_start]**AI Visualize Pro ($1–$5/mo):** Ongoing site-level text reviews up to a hard cap of 20 unique page routes[cite: 698].
* [cite_start]**AI Visualize Enterprise ($10/mo):** Unlocks 20+ pages or 5MB+ site content streams + programmatic API access (`GET /api/v1/scan/content`)[cite: 595, 699].
* [cite_start]**Bundle Pro ($20/mo):** Full premium AIOptimize tools (50 scans/day) + AI Visualize Pro included as a free perk[cite: 701].
* [cite_start]**Bundle Enterprise ($100+/mo):** High-volume API optimizations + Full AI Visualize Enterprise API data streaming pipelines[cite: 703].

## 4. Immediate Antigravity CLI Tasks
1. **Migration:** Scaffold the `v2` directory using the Vite/React/Express stack. Migrate existing Stripe webhook logic and Tailwind configs from the `v1` repository.
2. **Public Routing:** Build the unauthenticated root route (`/`) as the AI Visualize scanning interface.
3. [cite_start]**Private Routing:** Scaffold the authenticated dashboard (`/dashboard/optimize`) for the AIOptimize workspace[cite: 653].
4. **Scanner Logic:** Implement the lightweight HTML fetcher and Markdown parser for AI Visualize (ensuring it strictly avoids Puppeteer/Playwright).