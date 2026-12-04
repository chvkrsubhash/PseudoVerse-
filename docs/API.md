# AlgoLab Backend API Documentation

Base URL: `/api`

## Authentication (MongoDB + JWT)
Protected endpoints require a JWT issued by `/api/auth/register` or `/api/auth/login` in the `Authorization` header:
`Authorization: Bearer <jwt_token>`

## Endpoints

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Service & MongoDB connection health check |
| `POST` | `/api/auth/register` | Public (Rate-limited) | Register user in MongoDB Atlas & issue JWT |
| `POST` | `/api/auth/login` | Public (Rate-limited) | Authenticate user against MongoDB & issue JWT |
| `GET` | `/api/user/bookmarks` | User | List user's bookmarked algorithm IDs |
| `POST` | `/api/user/bookmarks` | User | Toggle bookmark for `{ "algorithm_id": "..." }` |
| `POST` | `/api/user/notes` | User | Save personal study note `{ "algorithm_id": "...", "note": "..." }` |
| `POST` | `/api/reports` | Public (Rate-limited) | Report a visualization or content issue |
| `POST` | `/api/feedback` | Public (Rate-limited) | Submit platform feedback `{ "category": "...", "message": "..." }` |
| `GET` | `/api/admin/reports` | Admin RBAC | View submitted issue reports |
| `GET` | `/api/admin/audit-logs` | Admin RBAC | View recent admin audit logs |
| `DELETE` | `/api/user/account` | User | Delete user account and associated data |
