# ResolveIT Architecture

## Overview

ResolveIT uses a **modular monolithic** architecture with clear separation between the React Single-Page Application (`client/`) and the Express REST API (`server/`).

## Database Schema (MongoDB / Mongoose)

- **Users:** `name`, `email` (unique), `passwordHash` (`select: false`), `role` (`admin` | `developer`), `avatar`, `timestamps`.
- **Projects:** `name`, `description`, `owner` (ref `User`), `members` (ref `User[]`), `timestamps`.
- **Issues:** `title`, `description`, `project` (ref `Project`), `reporter` (ref `User`), `assignee` (ref `User`), `status`, `priority`, `type`, `dueDate`, `timestamps`. Indexed on `{ project, status }`, `{ assignee }`, `{ reporter }`, `{ priority }`, `{ createdAt }`.
- **Comments:** `issue` (ref `Issue`), `author` (ref `User`), `content`, `timestamps`.
- **Notifications:** `recipient` (ref `User`), `message`, `type`, `relatedIssue` (ref `Issue`), `isRead`, `timestamps`.
- **ActivityLogs:** `actor` (ref `User`), `action`, `entityType`, `entityId`, `metadata`, `timestamps`.

## Backend Layers (`server/src/`)

- `config/` — Environment variables (`env.js`) and MongoDB connection (`db.js`).
- `constants/` — Role and issue enums (`roles.js`, `issues.js`).
- `models/` — Mongoose schemas and indexes.
- `validators/` — Zod schemas for request validation and mass-assignment prevention.
- `middleware/` — JWT authentication (`authenticate`), role checks (`authorize`), Zod validation (`validate`), and centralized error handling (`errorHandler.js`).
- `services/` — Business logic, authorization checks, activity recording, and notification triggers.
- `controllers/` — HTTP request/response handling.
- `routes/` — Versioned REST endpoints under `/api/v1`.

## Frontend Layers (`client/src/`)

- `components/common/` — Reusable design-system primitives (`Button`, `Input`, `Select`, `Modal`, `ConfirmDialog`, `Badge`, `Card`, `Dropdown`, `Table`, `Pagination`, `LoadingSpinner`, `EmptyState`, `ErrorMessage`).
- `components/layout/` — Responsive `AppLayout`, `Sidebar`, and `Navbar` (with `NotificationBell`).
- `pages/` — Route-level views (`auth/`, `dashboard/`, `projects/`, `issues/`, `profile/`).
- `services/` — Axios instance with Bearer token interceptor (`api.js`) and resource modules.
- `context/` & `hooks/` — `AuthContext` and `useAuth` for JWT session persistence.
- `routes/` — `ProtectedRoute` and `PublicRoute` guards.
