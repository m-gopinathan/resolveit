# ResolveIT

Full-stack **Bug Tracking & Issue Management Platform** built with the **MERN** stack (MongoDB, Express.js, React.js, Node.js).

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

## Documentation

- [Architecture](docs/architecture.md)
- [API Documentation](docs/api-documentation.md)
- [Code Review Findings](docs/findings.md)
