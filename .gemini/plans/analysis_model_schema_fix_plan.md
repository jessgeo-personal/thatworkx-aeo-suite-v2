# Plan: Fix MongoDB Schema Data Loss & History Rendering Limits

## 🎯 Goal
Resolve the issue where AEO scans loaded from history (or after user login) only present up to 3 pages for Pro/Enterprise accounts. The root cause is a database schema gap: `additionalPages`, `recommendations`, `detectedLinks`, `headings`, `aiContextContent`, `llmsContent`, and `overallGrade` are not defined in the `Analysis` schema in Analysis.js. Consequently, Mongoose strips them on `.save()`, leading to permanent data loss on historical runs. Additionally, the dashboard state hydration from history must be structurally aligned with the fresh scan payload.

---

## 🛠 Proposed Changes

### 1. Backend: Update Mongoose Model Schema
**Target File:** [Analysis.js](file:///D:/MyApps/aeo-audit-tool-v2/backend/models/Analysis.js)
* Add the following fields to the `analysisSchema` definition:
  ```javascript
  overallGrade: {
    type: String,
    default: 'F'
  },
  recommendations: {
    type: [mongoose.Schema.Types.Mixed],
    default: []
  },
  aiContextContent: {
    type: String,
    default: null
  },
  llmsContent: {
    type: String,
    default: null
  },
  additionalPages: {
    type: [mongoose.Schema.Types.Mixed],
    default: []
  },
  detectedLinks: {
    type: [String],
    default: []
  },
  headings: {
    type: [mongoose.Schema.Types.Mixed],
    default: []
  }
  ```

### 2. Backend: Pass Fields to Constructor
**Target File:** [server.js](file:///D:/MyApps/aeo-audit-tool-v2/backend/server.js)
* Update the `new Analysis({...})` instantiation in the `POST /api/analyze` route to map and store:
  * `overallGrade: result.overallGrade`
  * `recommendations: result.recommendations`
  * `aiContextContent: result.aiContextContent`
  * `llmsContent: result.llmsContent`
  * `additionalPages: result.additionalPages`
  * `detectedLinks: result.detectedLinks`
  * `headings: result.headings`

### 3. Frontend: Structurally Align State Hydration
**Target File:** [Dashboard.jsx](file:///D:/MyApps/aeo-audit-tool-v2/frontend/src/pages/Dashboard.jsx)
* In the `fetchUserAndUsage` hook (lines 68-87), reconstruct the `setResult` payload to have a nested `.results` key matching the fresh API response structure:
  ```javascript
  setResult({
    results: {
      url: latest.url,
      targetKeywords: latest.targetKeywords || [],
      overallScore: latest.overallScore,
      overallGrade: latest.overallGrade || (latest.overallScore >= 90 ? 'A' : latest.overallScore >= 80 ? 'B' : latest.overallScore >= 70 ? 'C' : latest.overallScore >= 60 ? 'D' : 'F'),
      analyzers: {
        technicalFoundation: latest.technicalFoundation,
        contentStructure: latest.contentStructure,
        pageLevelEEAT: latest.pageLevelEEAT,
        queryMatch: latest.queryMatch,
        aiVisibility: latest.aiVisibility,
        robotsTxt: latest.robotsTxt,
        markdownFiles: latest.markdownFiles,
        siteLevelEEAT: latest.siteLevelEEAT
      },
      recommendations: latest.recommendations || [],
      aiContextContent: latest.aiContextContent || null,
      llmsContent: latest.llmsContent || null,
      additionalPages: latest.additionalPages || [],
      detectedLinks: latest.detectedLinks || [],
      headings: latest.headings || [],
      processingTime: latest.processingTime,
      createdAt: latest.createdAt
    },
    analysisId: latest._id
  });
  ```

---

## ⚡ Impact & Risk Analysis

* **Code Gaps & Drift:** 
  * Modifies DB schemas and Express route mappings. The change is fully backwards-compatible (old documents will load with empty defaults instead of failing).
  * Aligning `Dashboard.jsx` `result` structure ensures no client-side crash occurs when loading historical documents containing raw list types.
* **Stripe Safety:** None (no payment endpoints are altered).
* **Pathing Reliability:** Uses environment-based `API_URL` values.
* **Silent Features:** Headless rendering is not impacted.

---

## 🧪 Test Plan

### Unit & Integration Verification
1. **Verification of Model Schema:**
   * Verify that instantiating a new `Analysis` document with `additionalPages` and `recommendations` saves successfully to MongoDB.
2. **Crawl Validation:**
   * Run a fresh scan as a Pro user. Ensure the response object has the full set of subpages.
   * Query the `/api/analyses` history endpoint. Ensure the returned document preserves the new crawl array fields.
3. **Frontend Hydration Check:**
   * Load the Dashboard directly. Ensure the visual lists, headings, and edge stats are rendered correctly from history without defaulting to mock fallback lists.
