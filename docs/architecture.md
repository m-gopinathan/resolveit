# ResolveIT Architecture

## Overview

ResolveIT uses a **modular monolithic** architecture with a clear separation between the React SPA (`client/`) and the Express REST API (`server/`).

## Backend Layers (`server/src/`)

- `config/` — Environment configuration (`env.js`) and database connection (`db.js`).
- `routes/` — Express route definitions grouped under `/api/v1`.
- `controllers/` — HTTP request parsing and response formatting.
- `services/` — Business logic (introduced progressively in feature phases).
- `models/` — Mongoose schemas and indexes.
- `middleware/` — Authentication, authorization, validation, and centralized error handling (`errorHandler.js`).
- `validators/` — Request payload validation.
- `utils/` — Shared utilities (`AppError.js`).
- `constants/` — Shared enums and constants.

## Frontend Layers (`client/src/`)

- `components/` — Reusable UI primitives (`common/`) and domain components (`layout/`, `dashboard/`, `issues/`, `projects/`, `notifications/`).
- `pages/` — Route-level views (`auth/`, `dashboard/`, `projects/`, `issues/`, `profile/`).
- `services/` — Axios client (`api.js`) and API service modules.
- `context/` & `hooks/` — State management and custom React hooks.
- `routes/` — Route definitions and auth guards.
