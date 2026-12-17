# ResolveIT

Full-stack **Bug Tracking & Issue Management Platform** built with the **MERN** stack (MongoDB, Express.js, React.js, Node.js).

## Live Deployment

- **Frontend (Vercel):** [https://resolveit-rouge.vercel.app](https://resolveit-rouge.vercel.app)
- **Backend API (Render):** [https://resolveit-ale7.onrender.com/api/v1](https://resolveit-ale7.onrender.com/api/v1)
- **API Health Check:** [https://resolveit-ale7.onrender.com/api/v1/health](https://resolveit-ale7.onrender.com/api/v1/health)

## Architecture Flowchart

```mermaid
flowchart LR
    User["User Browser"] -->|"HTTPS"| Client["React 19 + Vite SPA (Vercel)"]
    Client -->|"REST JSON + Bearer JWT"| API["Express.js API (Render)"]
    API -->|"CORS + Rate Limit + Zod"| MW["Auth & Validation Middleware"]
    MW -->|"Business Logic"| Svc["Services Layer"]
    Svc -->|"Mongoose ODM"| DB[("MongoDB Atlas")]
    Svc -->|"Audit & Alerts"| Logs["ActivityLogs & Notifications"]
```

## Key Features

- **Authentication & Authorization:** Registration, login, `bcrypt` password hashing, JWT authentication, protected routes, and role/project-level access control (`admin`, `developer`).
- **Project Management:** Create, edit, delete projects; manage team membership; view project-scoped issues.
- **Issue Management:** Full CRUD for bugs, features, improvements, and tasks with priority (`low`–`critical`), status workflow (`open` → `in_progress` → `in_review` → `resolved` → `closed`), assignee selection, due dates, search, filtering, sorting, and pagination.
- **Dashboard & Analytics:** Workspace KPI cards, Recharts status & priority distributions, project summaries, and recent issue updates.
- **Comments & Activity History:** Issue comment threads with author/owner/admin deletion controls and automatic audit trail (`ActivityLogs`) for creations, status/priority/assignment changes, and comments.
- **In-App Notifications:** Automatic notifications for issue assignments, status updates, and comments with navbar unread badge, popover list, and mark-as-read actions.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, Axios, Recharts, Lucide React
- **Backend:** Node.js, Express.js (ES Modules), MongoDB, Mongoose, JWT, bcrypt, Zod
- **Testing:** Vitest, Supertest, React Testing Library

## Local Setup

### Prerequisites

- Node.js v20+
- MongoDB (local service or MongoDB Atlas URI)

### 1. Install Dependencies

```bash
npm --prefix server install
npm --prefix client install
```

### 2. Configure Environment Variables

Copy the example environment files and update values as needed:

- `server/.env.example` → `server/.env`
- `client/.env.example` → `client/.env` (optional when using the Vite `/api` proxy)

### 3. Run in Development

```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:server

# Terminal 2 — Frontend SPA (http://localhost:5173)
npm run dev:client
```

### 4. Testing, Linting & Production Build

```bash
npm run test:server   # Backend API & security tests (Vitest + Supertest)
npm run test:client   # Frontend component tests (Vitest + React Testing Library)
npm run lint:client   # ESLint check
npm run build:client  # Vite production build
```

## Testing & Known Limitations

### Automated Test Coverage
- **Backend (`npm run test:server`):** `8` test files, `41` passing tests covering health checks, authentication/JWT, project CRUD & membership authorization, issue CRUD/filtering/pagination, dashboard aggregations, comments & activity logging, notifications, and security headers/error handling.
- **Frontend (`npm run test:client`):** `3` test files, `9` passing tests covering reusable UI components (`Button`, `Input`, `Badge`, `EmptyState`, `ErrorMessage`, `ConfirmDialog`, `Pagination`), `IssueFormModal`, and `LoginPage`.
- **Lint & Build:** ESLint passes with 0 errors/warnings; Vite production build splits `react-vendor` and `charts` chunks cleanly.

### Known Limitations
- Backend unit/integration tests mock Mongoose models for fast, deterministic execution; live database behavior is verified separately against MongoDB Atlas.
- The backend is hosted on Render's free tier, so the first API request after inactivity may experience a ~30–50 second cold start.
- Notifications are in-app only (no external email/push delivery in this release).

## Demonstration & Screenshots

- **Live Application:** [https://resolveit-rouge.vercel.app](https://resolveit-rouge.vercel.app)
- **API Health Endpoint:** [https://resolveit-ale7.onrender.com/api/v1/health](https://resolveit-ale7.onrender.com/api/v1/health)

## Code0 Usage Experience

Code0 development activities and independent review notes are documented in [docs/CodeZeroUsage.md](docs/CodeZeroUsage.md).

## Documentation

- [Architecture](docs/architecture.md)
- [API Documentation](docs/api-documentation.md)
- [CodeZero Usage](docs/CodeZeroUsage.md)
