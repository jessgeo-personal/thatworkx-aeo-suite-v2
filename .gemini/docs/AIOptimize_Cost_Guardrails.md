# AIOptimize Tier Isolation & Cost Guardrails

This document outlines the security architecture designed to enforce strict subscription boundaries and cost protections across the **AEO Suite**.

---

## 🎯 Architectural Intent

To maintain absolute zero computational overhead on AI Visualize standalone tiers ($1-$10/mo), the backend strictly prevents visualizer sessions from initiating premium external lookup routines (such as domain WHOIS TCP queries) or booting headless rendering scripts.

---

## 🔒 Security Gatekeeping

The backend resolves isPremium access criteria using the User method:
`user.hasPremiumAIOptimizeAccess()`

This method encapsulates the check:
```javascript
userSchema.methods.hasPremiumAIOptimizeAccess = function() {
  return ['pro', 'enterprise'].includes(this.subscription.type) && this.hasActiveSubscription();
};
```

### 🗺️ Entitlement Map

| User Tier | daily Limit | Page Ceiling | Site-Level EEAT (WHOIS) | Headless SSR (Playwright) |
| :--- | :--- | :--- | :--- | :--- |
| **Anonymous** | 1 scan/day | 3 pages | ❌ Disabled | ❌ Disabled |
| **Registered Free** | 3 scans/day | 3 pages | ❌ Disabled | ❌ Disabled |
| **Visualize Pro** | 50 scans/day | 20 pages | ❌ Disabled | ❌ Disabled |
| **Visualize Enterprise**| 50 scans/day | 100 pages | ❌ Disabled | ❌ Disabled |
| **AIOptimize Pro Bundle**| 50 scans/day | 20 pages | ✅ Enabled | ✅ Enabled |
| **AIOptimize Enterprise**| 100+ scans/day| 100 pages | ✅ Enabled | ✅ Enabled |
