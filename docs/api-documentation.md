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

## Users

### `GET /api/v1/users`

Protected. Lists users (`id`, `name`, `email`, `role`, `avatar`) for membership and assignment selection. Supports `?search=`.

## Projects

All `/api/v1/projects` endpoints require authentication (`Authorization: Bearer <token>`).

- `POST /api/v1/projects` — Create a project (creator becomes `owner` and initial member).
- `GET /api/v1/projects` — List projects the user owns or belongs to (or all projects for `admin`). Supports `?search=`.
- `GET /api/v1/projects/:id` — Get project details (requires membership or `admin`).
- `PATCH /api/v1/projects/:id` — Update project `name` or `description` (`owner` or `admin` only).
- `DELETE /api/v1/projects/:id` — Delete a project (`owner` or `admin` only).
- `POST /api/v1/projects/:id/members` — Add member by `userId` or `email` (`owner` or `admin` only).
- `DELETE /api/v1/projects/:id/members/:userId` — Remove member (`owner` or `admin` only; owner cannot be removed).

## Issues

All `/api/v1/issues` endpoints require authentication (`Authorization: Bearer <token>`).

- `POST /api/v1/issues` — Create an issue in an accessible project (assignee must be a project member).
- `GET /api/v1/issues` — List issues across accessible projects. Supports `?search=`, `?project=`, `?status=`, `?priority=`, `?type=`, `?assignee=`, `?sortBy=`, `?sortOrder=`, `?page=`, `?limit=`.
- `GET /api/v1/issues/:id` — Get issue details (requires project access).
- `PATCH /api/v1/issues/:id` — Update issue fields (`title`, `description`, `status`, `priority`, `type`, `assignee`, `dueDate`).
- `DELETE /api/v1/issues/:id` — Delete an issue (`reporter`, project `owner`, or `admin` only).

## Dashboard

### `GET /api/v1/dashboard`

Protected. Returns workspace summary counts (`totalProjects`, `totalIssues`, `openIssues`, `inProgressIssues`, `resolvedIssues`), `statusDistribution`, `priorityDistribution`, `projectSummaries`, and `recentIssues` scoped to the user's accessible projects.

## Comments & Activity

All endpoints require authentication (`Authorization: Bearer <token>`) and project access.

- `GET /api/v1/issues/:issueId/comments` — List comments for an issue chronologically.
- `POST /api/v1/issues/:issueId/comments` — Add a comment (`content`) and log `comment_added` activity.
- `DELETE /api/v1/issues/:issueId/comments/:commentId` — Delete a comment (author, project owner, or admin only).
- `GET /api/v1/activity` — List activity logs. Supports `?entityType=`, `?entityId=`, `?page=`, `?limit=`.

## Notifications

All `/api/v1/notifications` endpoints require authentication (`Authorization: Bearer <token>`).

- `GET /api/v1/notifications` — List notifications for the current user (`notifications`, `unreadCount`, `pagination`).
- `GET /api/v1/notifications/unread-count` — Get unread notification count (`unreadCount`).
- `PATCH /api/v1/notifications/:id/read` — Mark a notification as read (recipient only).
- `PATCH /api/v1/notifications/read-all` — Mark all unread notifications for the current user as read.

## Error Response Format

Unmatched routes and operational errors return a consistent JSON structure:

```json
{
  "success": false,
  "message": "Error description"
}
```
