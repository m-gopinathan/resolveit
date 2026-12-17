# ResolveIT

Full-stack Bug Tracking & Issue Management Platform built with the MERN stack (MongoDB, Express.js, React.js, Node.js).

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS, React Router, Axios
- **Backend:** Node.js, Express.js (ES Modules), MongoDB, Mongoose
- **Testing:** Vitest, Supertest

## Repository Structure

- `client/` — React + Vite frontend application
- `server/` — Express.js + Mongoose REST API server
- `docs/` — Architecture, API documentation, and Code0 usage log

## Local Setup

### Prerequisites

- Node.js (v20+ recommended)
- MongoDB (local instance or MongoDB Atlas URI)

### 1. Install Dependencies

```bash
npm --prefix server install
npm --prefix client install
```

### 2. Configure Environment Variables

Copy the example environment files and update values as needed:

- `server/.env.example` → `server/.env`
- `client/.env.example` → `client/.env` (optional if using Vite dev proxy)

### 3. Run in Development

Start the backend API server:

```bash
npm run dev:server
```

Start the frontend Vite dev server:

```bash
npm run dev:client
```

### 4. Verify Health Check

- Backend: `GET http://localhost:5000/api/v1/health`
- Frontend: `http://localhost:5173`

## Documentation

- [Architecture](docs/architecture.md)
- [API Documentation](docs/api-documentation.md)
- [Code0 Usage Log](docs/code0-usage.md)
