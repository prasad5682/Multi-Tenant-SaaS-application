# System Architecture Document

## 1. System Architecture Overview

The system follows a standard client-server architecture with clear separation of concerns.

### Components:
- Client (Browser)
- React Frontend
- Node.js Backend API
- PostgreSQL Database

Authentication is handled using JWT tokens.

📌 **Diagram Location:**  
`docs/images/system-architecture.png`

---

## 2. Database Schema Design

The database follows a relational multi-tenant schema.

### Tables:
- tenants
- users
- projects
- tasks
- audit_logs

All tenant-specific tables include `tenant_id` for isolation.

📌 **ERD Location:**  
`docs/images/database-erd.png`

---

## 3. API Architecture

### Auth APIs
- POST /api/auth/register-tenant (Public)
- POST /api/auth/login (Public)
- GET /api/auth/me (Authenticated)

### Tenant APIs
- GET /api/tenants (Super Admin)
- GET /api/tenants/:id (Admin/Super Admin)

### User APIs
- POST /api/tenants/:id/users (Tenant Admin)
- GET /api/tenants/:id/users (Authenticated)

### Project APIs
- POST /api/projects
- GET /api/projects
- PUT /api/projects/:id
- DELETE /api/projects/:id

### Task APIs
- POST /api/projects/:id/tasks
- GET /api/projects/:id/tasks
- PATCH /api/tasks/:id/status
