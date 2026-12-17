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

## Error Response Format

Unmatched routes and operational errors return a consistent JSON structure:

```json
{
  "success": false,
  "message": "Error description"
}
```
