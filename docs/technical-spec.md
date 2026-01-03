# Technical Specification

## 1. Project Structure

### Backend
backend/
├── src/
│   ├── controllers/   # Business logic
│   ├── models/        # Database models
│   ├── routes/        # API routes
│   ├── middleware/    # Auth, RBAC, error handling
│   ├── utils/         # Helpers and services
│   └── config/        # DB and env config
├── migrations/
├── seeds/
└── tests/

### Frontend
frontend/
├── src/
│   ├── pages/
│   ├── components/
│   ├── services/
│   ├── hooks/
│   └── utils/
└── public/

---

## 2. Development Setup Guide

### Prerequisites
- Node.js v18+
- Docker & Docker Compose
- PostgreSQL (via Docker)

### Environment Variables
- DB_HOST
- DB_PORT
- DB_NAME
- DB_USER
- DB_PASSWORD
- JWT_SECRET
- FRONTEND_URL

### Run Locally
```bash
docker-compose up -d
