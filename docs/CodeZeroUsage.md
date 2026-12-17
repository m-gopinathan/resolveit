# ResolveIT — Focused Code Review Report

**Review Tool:** Codezero Extension  
**Scope:** Authentication & Security, Issue Querying, Accessibility, Notification Management  
**Review Type:** Focused Code Review

This document summarizes the findings from a focused code review of four core areas of ResolveIT. The review examined implementation logic, security controls, edge cases, and recommended verification steps.

---

## 1. Authentication & Mass Assignment Protection

**Reviewed Files:**
- `server/src/middleware/authMiddleware.js`
- `server/src/validators/authValidator.js`
- `server/src/services/authService.js`

**Objective:**

Ensure user registration cannot accept arbitrary role assignments, prevent password hash exposure, and handle expired or invalid JWTs safely.

**Review Findings:**

- The `registerSchema` accepts only `name`, `email`, and `password`.
- The Zod validation pipeline replaces `req.body` with validated data, stripping unknown fields.
- `registerUser()` explicitly assigns `role: USER_ROLES.DEVELOPER`, preventing users from assigning themselves privileged roles.
- JWT authentication validates the Bearer token format before verification.
- Expired and malformed JWTs are handled through `TokenExpiredError` and `JsonWebTokenError`, returning `401 Unauthorized`.
- The `passwordHash` field is protected using Mongoose's `select: false`, `toJSON`, and `formatUser()`.

**Identified Edge Case:**

The `authenticate` middleware passes `decoded.sub` directly to `User.findById()` without first validating whether it is a valid MongoDB ObjectId.

A malformed JWT subject can therefore trigger a Mongoose `CastError`, which may be handled as `400 Bad Request` instead of the expected `401 Unauthorized`.

**Recommended Verification:**

- Run `npm run test:server`.
- Verify `server/tests/auth.test.js` (8 tests).
- Verify `server/tests/security.test.js` for expired-token handling and authorization role checks.
- Add a regression test for malformed JWT subjects.

**Review Outcome:**

Registration role protection, JWT validation, and password hash exclusion were verified during the review. One JWT subject validation edge case was identified for remediation.

---

## 2. Issue Querying & Project-Level Authorization

**Reviewed Files:**
- `server/src/services/issueService.js`

**Objective:**

Support flexible issue filtering and searching while enforcing project-level authorization and preventing query or regular-expression injection.

**Review Findings:**

- `listIssues` supports multiple query parameters:
  - `search`
  - `project`
  - `status`
  - `priority`
  - `type`
  - `sortBy`
  - `page`
  - `limit`
- Search input is escaped using regular-expression metacharacter replacement before constructing a RegExp.
- When a project ID is supplied, the service validates the ObjectId and checks project membership using `hasProjectAccess()`.
- Unauthorized project access returns `403 Forbidden`.
- Non-admin users without a specified project are restricted to their accessible project IDs.
- Sorting is restricted to the `ALLOWED_SORT_FIELDS` allowlist:
  - `createdAt`
  - `updatedAt`
  - `priority`
  - `status`
  - `dueDate`
  - `title`
- Pagination limits are bounded between 1 and 50.

**Identified Edge Case:**

Unrecognized `status`, `priority`, or `type` values currently return empty results rather than `400 Bad Request`.

**Recommended Verification:**

- Run `npm run test:server`.
- Verify `server/tests/issue.test.js` (6 tests).
- Check pagination metadata, project-level authorization, and assignee membership validation.
- Add tests for invalid filter values.

**Review Outcome:**

Safe regex searching, project-scoped authorization, allowlisted sorting, and bounded pagination were verified during the review. Invalid filter validation remains an improvement opportunity.

---

## 3. Modal & ConfirmDialog Accessibility

**Reviewed Files:**
- `client/src/components/common/Modal.jsx`
- `client/src/components/common/ConfirmDialog.jsx`

**Objective:**

Provide accessible and consistent dialog components with keyboard dismissal, backdrop handling, and safe asynchronous loading states for destructive actions.

**Review Findings:**

- `Modal` implements `role="dialog"` and `aria-modal="true"`.
- Dialog labels are provided through `aria-label`, using the title where available.
- The close button includes an accessible label.
- Escape key handling is implemented through a `keydown` event listener.
- The listener is registered only while the modal is open and cleaned up on close or unmount.
- `ConfirmDialog` disables the Cancel button during asynchronous operations.
- The confirmation button displays a loading state to prevent repeated actions.

**Identified Edge Case:**

The modal does not currently implement:
- Keyboard focus trapping within the dialog.
- Focus restoration to the original trigger element after closing.

These improvements are necessary for a more complete keyboard-accessible dialog experience.

**Recommended Verification:**

- Run `npm run test:client`.
- Verify `client/src/components/common/CommonComponents.test.jsx` (6 tests).
- Run `npm run lint:client`.
- Add accessibility tests for focus trapping and focus restoration.

**Review Outcome:**

Dialog ARIA attributes, Escape key handling, event listener cleanup, and asynchronous button locking were verified during the review. Focus management remains an identified accessibility improvement.

---

## 4. Notification Deduplication & Ownership Protection

**Reviewed Files:**
- `server/src/services/notificationService.js`
- `server/src/services/commentService.js`

**Objective:**

Ensure notifications for assignments, status changes, and comments are generated reliably without duplicate notifications, self-notifications, or unauthorized cross-user access.

**Review Findings:**

- `notifyUsers` normalizes recipient IDs into strings.
- Empty recipient IDs and the actor's own ID are excluded.
- Duplicate recipients are removed using a `Set` before `Notification.insertMany()`.
- Users who are both reporters and assignees receive at most one notification for the same event.
- Users do not receive notifications for their own actions.
- `markNotificationAsRead` validates notification IDs using `assertValidObjectId`.
- Missing notifications return `404 Not Found`.
- Attempts to access another user's notification return `403 Forbidden`.
- Notification ownership is checked against the authenticated recipient.

**Identified Edge Case:**

Notification creation is awaited inline in `createComment` and `updateIssue`.

A transient notification database failure could therefore cause the parent comment or issue update operation to fail, even when its primary operation could otherwise succeed.

**Recommended Improvement:**

Consider isolating secondary notification failures using appropriate error handling and logging, ensuring that successful primary operations are not incorrectly reported as failures.

**Recommended Verification:**

- Run `npm run test:server`.
- Verify `server/tests/notification.test.js` (5 tests).
- Check unread counts, cross-user access protection, and `markAllAsRead`.
- Add tests for notification failure handling.

**Review Outcome:**

Recipient deduplication, actor exclusion, and per-user notification ownership enforcement were verified during the review. Notification failure isolation remains an improvement opportunity.

---

## 5. Overall Review Summary

| Review Area | Key Strength | Identified Improvement |
|---|---|---|
| Authentication | Role protection, JWT handling, password hash exclusion | Validate JWT subject ObjectId |
| Issue Querying | Regex escaping, project authorization, bounded pagination | Reject invalid filter values |
| Accessibility | ARIA attributes, Escape handling, async loading states | Focus trapping and restoration |
| Notifications | Deduplication, actor exclusion, ownership checks | Isolate notification write failures |

### Overall Assessment

The focused Codezero review identified several positive implementation practices across ResolveIT, particularly in authentication security, project-level authorization, input handling, dialog behavior, and notification ownership.

The review also highlighted specific edge cases and improvement opportunities that should be addressed through targeted fixes and regression testing.

**Verification Note:** Findings documented here reflect the Codezero review. Recommended test commands and additional remediation items should be independently executed and verified before being considered complete.

---

**Document:** ResolveIT — Focused Code Review Report  
**Review Tool:** Codezero Extension  
**Coverage:** 4 Core Application Areas