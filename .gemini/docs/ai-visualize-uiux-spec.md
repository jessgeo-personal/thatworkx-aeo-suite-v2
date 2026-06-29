# UI/UX Specification: AI Visualize (aeo.thatworkx.com)
**Design Language:** Minimalist, High-Contrast, Developer-Centric (Dark Mode: bg-dark-950, primary-500 accents).
**Layout Architecture:** Contextual Canvas with Unified Top Bar (No sidebars).

## 1. Public Homepage & Universal Navigation (State: Unauthenticated)
The public homepage functions entirely as the active tool. 

### Global Top Bar (Sticky, glassmorphism backdrop-blur)
* **Left:** `ThatWorkx AEO Hub` -> Next to it, a sleek product switcher dropdown currently displaying `[ 👁️ AI Visualize ]`.
* **Right:** A `[ Sign In / Register ]` button (or UserMenu if logged in).
* **Auth Behavior:** Clicking Sign In triggers a centered, blurred-background modal for OAuth/Magic Link entry. No page redirects.

### Hero & Input Canvas (Pre-Scan)
* **Header:** "See What AI-Bots See in Your Data" (text-dark-50).
* **Command Input:** A full-width, glowing input bar (border-primary-500 on focus) optimized for URL pasting.
* **Action:** `[ Initiate Scan ]` button.
* **Scan Limits:** The Free Tier crawls the first 3 pages and AI-focused markdowns (robots.txt, llms.txt, ai-context.md). Remaining pages are locked.
* **Rate Limiting:** Managed via IP + LocalStorage (Cap: 5 scans/day for guest users).

---

## 2. The Processing Animation (The "Waterfall" Crawl)
When a scan is initiated, the hero minimizes to the top, and the canvas becomes a live execution feed.

* **Step 1:** UI flashes `Fetching /robots.txt directives...`
* **Step 2:** A vertical list of target routes appears as skeletons representing:
  * Page 1 of 3: `/`
  * Page 2 of 3: `/about`
  * Page 3 of 3: `/blog`
  * Probing AI-focused directories: `/llms.txt`, `/ai-context.md`
  * Detecting remaining pages: `[ 🔒 Locked - 14 other pages found ]`
* **Step 3 (Live Injection):** As data returns, each route block activates. If successful, the markdown streams into the block using a rapid staggered fade-in. If a SPA trap is hit, it flashes an amber warning inline.

---

## 3. The Diagnostic Workspace (State: Post-Scan / Authenticated)
A unified canvas displaying the extracted data.

### Tab 1: "Extracted Markdown"
Clean, monospace blocks separated by URL route.

* **Route Success State (Example):**
  [ GET 200 ] /solutions/enterprise-api
  ```text
  # Enterprise Data Pipelines
  Scale your AEO infrastructure with raw text extraction endpoints. 
  Rate limits: 10k requests/min.
  ```

* **SPA Trap State:**   
  [ ⚠️ Client-Side Render Detected ] /checkout
  * Extraction Failed: 0 Bytes of Static Text. This route relies heavily on unrendered JavaScript. Budget-constrained AI crawlers will likely abandon this page before execution completes.

* **Locked Pages Card:**
  * Renders a lock symbol for pages 4+: `[ 🔒 Locked - Pro Upgrade Required ] /solutions`
  * Description: *"Upgrade to Pro to extract markdown and run deep audits on the remaining 14 pages of this website."*

### Tab 2: "Edge Diagnostics" (Quick Status)
A clean Bento-box grid of binary HTTP/Header checks:

* **Card A:** CDN/WAF Firewall Status (PASS/FAIL)
* **Card B:** X-Robots-Tag Headers (DETECTED/NONE)
* **Card C:** /llms.txt Presence (TRUE/FALSE)

---

## 4. The Inter-App CTA Upsell Bridge
Anchored at the bottom of the scan results, driving users to AIOptimize.

* **Visual Design:** A dark, glowing bordered panel (border-primary-500/30).
* **Crisp Copy:** "Free scan complete. Audited 3 pages and AI markdowns. 14 other pages detected."
* **The Action Hook:** A prominent button reading [ 👉 Launch AIOptimize to Fix Blockers ].
* **Routing Logic:**
  * Unauthenticated: Triggers Auth Modal -> registers account -> routes to AIOptimize dashboard.
  * Registered Free: Seamlessly loads the AIOptimize workspace canvas.
  * Premium Upgrade: Triggers the unified billing modal if limits are exceeded.