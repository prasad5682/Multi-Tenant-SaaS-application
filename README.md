# Multi-Tenant SaaS Platform – Project & Task Management System

## Overview
This project is a **production-ready Multi-Tenant SaaS Platform** that allows multiple organizations (tenants) to independently register, manage users, create projects, and track tasks.  
The system ensures **strict tenant data isolation**, **role-based access control (RBAC)**, and **subscription plan enforcement**.

The application is fully **Dockerized** and can be started with a single command.

---

## Key Features
- Multi-tenant architecture with complete data isolation
- Subdomain-based tenant identification
- JWT-based authentication (24-hour expiry)
- Role-based access control (Super Admin, Tenant Admin, User)
- Subscription plans with enforced limits
- Project and task management
- Task assignment and status tracking
- Audit logging for critical operations
- Docker-based one-command deployment

---

## Technology Stack

### Backend
- Node.js
- Express.js
- PostgreSQL
- JWT (Authentication)
- bcrypt (Password hashing)

### Frontend
- React
- Axios
- React Router

### DevOps
- Docker
- Docker Compose

---

## Architecture Overview
The system follows a layered architecture:

- **Client (Browser)** → React Frontend
- **Frontend** → Express Backend API
- **Backend** → PostgreSQL Database
- **Authentication** → JWT-based stateless authentication

Architecture Diagram:  
`docs/images/system-architecture.png`

Database ER Diagram:  
`docs/images/database-erd.png`

---

## Project Structure

```text
multi-tenant-saas-application/
├── backend/
│   ├── src/
│   ├── migrations/
│   ├── seeds/
│   ├── Dockerfile
│   ├── entrypoint.sh
│   ├── .env
│   └── .env.example
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   └── package.json
├── docs/
│   ├── research.md
│   ├── PRD.md
│   ├── architecture.md
│   ├── technical-spec.md
│   └── images/
├── docker-compose.yml
├── submission.json
└── README.md

Environment Variables

All environment variables are defined in:

backend/.env.example
backend/.env

Key Variables

Database

DB_HOST

DB_PORT

DB_NAME

DB_USER

DB_PASSWORD

Authentication

JWT_SECRET

JWT_EXPIRES_IN

Server

PORT

NODE_ENV

Frontend (CORS)

FRONTEND_URL

For Docker setup, service names are used instead of localhost.

Docker Setup (MANDATORY)
Prerequisites

Docker Desktop

Docker Compose

Start Application (One Command)
docker compose up -d

Stop Application
docker compose down -v

Health Check

Backend health check endpoint:

GET /api/health


Expected response:

{
  "status": "ok",
  "database": "connected"
}

Seed Data (For Evaluation)

The database is automatically initialized with migrations and seed data when Docker starts.

Test Credentials

Super Admin

Email: superadmin@system.com

Password: Admin@123

Demo Tenant

Subdomain: demo

Tenant Admin

Email: admin@demo.com

Password: Demo@123

Users

user1@demo.com
 / User@123

user2@demo.com
 / User@123

These credentials are documented in submission.json.

API Overview

The backend provides RESTful APIs for:

Authentication

Tenant Management

User Management

Project Management

Task Management

All APIs return responses in a consistent format:

{
  "success": true,
  "message": "optional",
  "data": {}
}


Detailed API documentation is available in:

docs/API.md

How to Verify After Startup
docker compose ps
curl http://localhost:5000/api/health


Open browser:

http://localhost:3000
