# Code0 Usage Documentation

This document records actual usage of the **Code0** VS Code extension during ResolveIT development.

> **Integrity Notice:** Only record genuine Code0 interactions performed in VS Code. Replace each `[TODO]` placeholder below after running the corresponding task in the Code0 extension.

---

## Activity 1 — Authentication Middleware & Mass-Assignment Review

- **Development Activity:** Review and harden JWT authentication and registration input handling.
- **Problem Being Solved:** Ensure `POST /api/v1/auth/register` never accepts an arbitrary `role` field (mass assignment) and that `authenticate` handles expired or malformed JWTs safely.
- **How Code0 Was Used:** `[TODO: Describe the exact prompt or Code0 action you ran in VS Code on server/src/middleware/authMiddleware.js and server/src/validators/authValidator.js.]`
- **Relevant Generated or Suggested Implementation:** `[TODO: Summarize or paste the actual Code0 suggestion or diff you reviewed.]`
- **What Was Independently Reviewed:** Verified that `registerSchema` in `server/src/validators/authValidator.js` omits `role`, `validate()` replaces `req.body` with Zod-parsed data, and `User.js` sets `passwordHash` with `select: false` plus `toJSON` sanitization.
- **What Was Tested:** Ran `npm run test:server` (`server/tests/auth.test.js` — 8 tests passing, including registration role enforcement and invalid/missing JWT checks).
- **Final Outcome:** `[TODO: Confirm the final outcome after your Code0 review.]`

---

## Activity 2 — Issue Filtering, Sorting & Pagination Query Logic

- **Development Activity:** Implement and review multi-parameter issue querying (`search`, `project`, `status`, `priority`, `type`, `sortBy`, `page`, `limit`).
- **Problem Being Solved:** Safely support regex search, project-access scoping for non-admin users, and paginated results without exposing unauthorized project issues.
- **How Code0 Was Used:** `[TODO: Describe the exact prompt or Code0 action you ran in VS Code on server/src/services/issueService.js.]`
- **Relevant Generated or Suggested Implementation:** `[TODO: Summarize or paste the actual Code0 suggestion or diff you reviewed.]`
- **What Was Independently Reviewed:** Verified regex special-character escaping in `listIssues`, `hasProjectAccess` enforcement when `?project=` is supplied, and `ALLOWED_SORT_FIELDS` allowlisting.
- **What Was Tested:** Ran `npm run test:server` (`server/tests/issue.test.js` — 6 tests passing, including pagination metadata and 403 non-member checks).
- **Final Outcome:** `[TODO: Confirm the final outcome after your Code0 review.]`

---

## Activity 3 — Reusable Frontend Modal & Confirmation Dialog Components

- **Development Activity:** Build and accessibility-check reusable `Modal` and `ConfirmDialog` components for destructive project and issue actions.
- **Problem Being Solved:** Provide consistent keyboard (`Escape`), backdrop-click, and loading-state handling across delete confirmations.
- **How Code0 Was Used:** `[TODO: Describe the exact prompt or Code0 action you ran in VS Code on client/src/components/common/Modal.jsx and ConfirmDialog.jsx.]`
- **Relevant Generated or Suggested Implementation:** `[TODO: Summarize or paste the actual Code0 suggestion or diff you reviewed.]`
- **What Was Independently Reviewed:** Checked `role="dialog"`, `aria-modal="true"`, `Escape` key listener cleanup, and disabled button states during async deletion.
- **What Was Tested:** Ran `npm run test:client` (`client/src/components/common/CommonComponents.test.jsx` — 6 tests passing, including `ConfirmDialog` confirm/cancel callbacks) and `npm run lint:client`.
- **Final Outcome:** `[TODO: Confirm the final outcome after your Code0 review.]`

---

## Activity 4 — Notification Triggers & Recipient Deduplication

- **Development Activity:** Trigger in-app notifications on issue assignments, status updates, and comments without notifying the acting user.
- **Problem Being Solved:** Prevent duplicate notifications or self-notifications when a user is both the reporter and assignee, or when updating their own issue.
- **How Code0 Was Used:** `[TODO: Describe the exact prompt or Code0 action you ran in VS Code on server/src/services/notificationService.js.]`
- **Relevant Generated or Suggested Implementation:** `[TODO: Summarize or paste the actual Code0 suggestion or diff you reviewed.]`
- **What Was Independently Reviewed:** Verified `Set` deduplication and `id !== actorStr` filtering in `notifyUsers`, plus recipient ownership checks in `markNotificationAsRead`.
- **What Was Tested:** Ran `npm run test:server` (`server/tests/notification.test.js` — 5 tests passing, including 403 check on another user's notification).
- **Final Outcome:** `[TODO: Confirm the final outcome after your Code0 review.]`
