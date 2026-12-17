# ResolveIT API Documentation

Base URL: `/api/v1`

## Health Check

### `GET /api/v1/health`

Returns API service and database connection status.

**Response (`200 OK`):**

```json
{
  "success": true,
  "status": "ok",
  "service": "ResolveIT API",
  "environment": "development",
  "timestamp": "2026-12-17T00:00:00.000Z",
  "database": {
    "state": "connected"
  }
}
```

## Authentication

### `POST /api/v1/auth/register`

Registers a new developer account and returns a JWT token.

**Request Body:**

```json
{
  "name": "Jane Developer",
  "email": "jane@example.com",
  "password": "Password123!"
}
```

**Response (`201 Created`):**

```json
{
  "success": true,
  "message": "Registration successful.",
  "data": {
    "user": {
      "id": "...",
      "name": "Jane Developer",
      "email": "jane@example.com",
      "role": "developer",
      "avatar": ""
    },
    "token": "<jwt>"
  }
}
```

### `POST /api/v1/auth/login`

Authenticates an existing user and returns a JWT token.

### `GET /api/v1/auth/me`

Protected (`Authorization: Bearer <token>`). Returns the currently authenticated user.

### `POST /api/v1/auth/logout`

Protected (`Authorization: Bearer <token>`). Confirms logout for stateless JWT sessions.

## Error Response Format

Unmatched routes and operational errors return a consistent JSON structure:

```json
{
  "success": false,
  "message": "Error description"
}
```
