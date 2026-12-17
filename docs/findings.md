# ResolveIT — Focused Code Review Findings

This document summarizes focused code review using Codezero extension  findings across 4 core areas of ResolveIT.

---

## Finding 1 — Authentication & Mass Assignment

- **Reviewed Files:** `server/src/middleware/authMiddleware.js`, `server/src/validators/authValidator.js`, `server/src/services/authService.js`
- **Problem Being Solved:** Ensure `POST /api/v1/auth/register` never accepts an arbitrary `role` field (mass assignment), `passwordHash` is never leaked, and `authenticate` handles expired or invalid JWTs safely.
- **How It Was Reviewed:** Inspected the Zod validation pipeline (`registerSchema`, `validate()`), `User` schema projection (`select: false` + `toJSON`), `authService.registerUser`, and `authenticate` / `authorize` middleware.
- **Key Findings & Edge Cases:**
  - `registerSchema` only accepts `name`, `email`, and `password`, and `validate()` replaces `req.body` with `result.data`, stripping unknown fields. `registerUser()` explicitly assigns `role: USER_ROLES.DEVELOPER`.
  - `authenticate` validates the `Bearer` prefix, verifies the JWT, and maps `TokenExpiredError` / `JsonWebTokenError` to `401 AppError`.
  - `passwordHash` is excluded by `select: false`, `toJSON`, and `formatUser()`.
  - **Edge case:** `authenticate` passes `decoded.sub` to `User.findById` without checking `assertValidObjectId(decoded.sub)` first (a non-ObjectId `sub` hits `CastError` -> `400` in `errorHandler.js` rather than `401`).
- **Recommended Verification Steps:**
  - Run `npm run test:server` (`server/tests/auth.test.js` — 8 tests; `server/tests/security.test.js` — expired token & `authorize` role checks).
- **Final Outcome:** Verified secure registration, JWT handling, and `passwordHash` exclusion.

---

## Finding 2 — Issue Querying & Authorization

- **Reviewed Files:** `server/src/services/issueService.js`
- **Problem Being Solved:** Support multi-parameter issue querying (`search`, `project`, `status`, `priority`, `type`, `sortBy`, `page`, `limit`) while enforcing project-level access and preventing query/regex injection.
- **How It Was Reviewed:** Inspected `listIssues` filter construction, regex escaping, project access checks, sort-field allowlisting, and pagination bounds.
- **Key Findings & Edge Cases:**
  - `listIssues` escapes regex metacharacters (`trimmedSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')`) before building `new RegExp(..., 'i')`.
  - When `?project=` is provided, `listIssues` validates the ObjectId and enforces `hasProjectAccess(project, currentUser)` (`403` for non-members). When omitted for non-admins, queries are scoped to accessible project IDs.
  - Sorting is restricted to `ALLOWED_SORT_FIELDS` (`createdAt`, `updatedAt`, `priority`, `status`, `dueDate`, `title`), and `limit` is clamped to `1..50`.
  - **Edge case:** Unrecognized `?status=` / `?priority=` / `?type=` values return empty results (`0` matches) rather than `400`.
- **Recommended Verification Steps:**
  - Run `npm run test:server` (`server/tests/issue.test.js` — 6 tests covering pagination metadata, project access, and assignee membership validation).
- **Final Outcome:** Verified safe regex search, project-scoped authorization, and bounded pagination/sorting.

---

## Finding 3 — Modal & ConfirmDialog Accessibility

- **Reviewed Files:** `client/src/components/common/Modal.jsx`, `client/src/components/common/ConfirmDialog.jsx`
- **Problem Being Solved:** Provide accessible, consistent dialogs with `Escape` key dismissal, backdrop click handling, and safe async loading states on destructive actions.
- **How It Was Reviewed:** Inspected ARIA attributes, `useEffect` keyboard event cleanup, and button disabled/loading states in `Modal` and `ConfirmDialog`.
- **Key Findings & Edge Cases:**
  - `Modal` sets `role="dialog"`, `aria-modal="true"`, `aria-label={title || 'Modal'}`, and `aria-label="Close modal"` on the close button.
  - The `keydown` listener for `Escape` is only attached when `isOpen` is `true` and is cleaned up on close/unmount.
  - `ConfirmDialog` disables the Cancel button (`disabled={loading}`) and renders a loading spinner on the confirm button (`loading={loading}`) during async operations.
  - **Edge case:** `Modal` does not currently trap `Tab` focus inside the dialog or restore focus to the trigger element on close.
- **Recommended Verification Steps:**
  - Run `npm run test:client` (`client/src/components/common/CommonComponents.test.jsx` — 6 tests including `ConfirmDialog` confirm/cancel callbacks) and `npm run lint:client`.
- **Final Outcome:** Verified dialog ARIA attributes, keyboard `Escape` cleanup, and async button locking.

---

## Finding 4 — Notification Deduplication & Ownership

- **Reviewed Files:** `server/src/services/notificationService.js`, `server/src/services/commentService.js`
- **Problem Being Solved:** Generate in-app notifications for assignments, status changes, and comments without duplicate notifications, self-notifications, or cross-user read/update access.
- **How It Was Reviewed:** Inspected `notifyUsers` recipient filtering/deduplication, `markNotificationAsRead` ownership checks, and call sites in `commentService.js` and `issueService.js`.
- **Key Findings & Edge Cases:**
  - `notifyUsers` normalizes IDs to strings, filters out empty values and `actorStr` (`id && id !== actorStr`), and deduplicates via `new Set(...)` before `Notification.insertMany`. A user who is both `reporter` and `assignee` receives at most one notification, and never for their own actions.
  - `markNotificationAsRead` validates `notificationId` via `assertValidObjectId`, returns `404` if missing, and enforces `getIdString(notification.recipient) !== getIdString(currentUser)` → `403`.
  - **Edge case:** `notifyUsers` is awaited inline inside `createComment` and `updateIssue`; wrapping it in a non-blocking `try/catch` logger could prevent a transient notification write failure from failing the parent action.
- **Recommended Verification Steps:**
  - Run `npm run test:server` (`server/tests/notification.test.js` — 5 tests covering unread counts, `403` cross-user protection, and `markAllAsRead`).
- **Final Outcome:** Verified recipient deduplication, actor exclusion, and per-user notification ownership enforcement.
