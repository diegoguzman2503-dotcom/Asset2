---
name: Verification flow
description: Registration OTP mock flow and how pendingUser state works across screens
---

AuthContext has two user states: `user` (active) and `pendingUser` (awaiting verification). Registration creates a pendingUser with `emailVerified: false, phoneVerified: false` stored in `@studio_pending_user`. The AuthGate in `_layout.tsx` routes to `/(auth)/verify-email` or `/(auth)/verify-phone` based on which step is incomplete. Mock OTP code: `123456`.

**Why:** Frontend-only app with no backend, so real email/SMS delivery is impossible. The mock keeps the UX flow realistic for demo.

**How to apply:** If adding real OTP, replace `verifyEmailCode`/`verifyPhoneCode` in AuthContext with API calls; the screen components just need the functions to resolve a boolean.
