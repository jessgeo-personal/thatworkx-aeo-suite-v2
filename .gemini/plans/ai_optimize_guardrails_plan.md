# Developer Blueprint: AIOptimize Cost Guardrails & Tier Security

This document outlines the security changes in `backend/server.js` to ensure standalone visualizer plans do not trigger WHOIS and external site audit queries.

---

## Technical Details

1. **Vulnerability:**
   The `hasActiveSubscription()` method on `UserSchema` checks if the status is active. Since `visualize_pro` has status active, it evaluates to `true`.
   In `backend/server.js`:
   `const isPremium = req.user ? req.user.hasActiveSubscription() : false;`
   This is passed to `runCompleteAnalysis(url, targetKeywords, { isPremium })`.
   When `isPremium` is true, the site-level E-E-A-T analyzer runs a WHOIS TCP/IP socket query. This leaks network traffic and can exceed rate limits.

2. **Resolution:**
   Define `isPremium` in `server.js` to strictly require AIOptimize premium bundles (`pro` or `enterprise`):
   ```javascript
   const isPremium = req.user && 
                     ['pro', 'enterprise'].includes(req.user.subscription.type) && 
                     req.user.hasActiveSubscription();
   ```

3. **Verification:**
   We will update `backend/analyzers/index.test.js` to verify that `siteLevelEEAT` is skipped for `visualize_pro` but runs for `pro` users.
