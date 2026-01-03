# Research Document – Multi-Tenant SaaS Platform

## 1. Multi-Tenancy Analysis

Multi-tenancy is a software architecture where a single application instance serves multiple organizations (tenants) while ensuring strict data isolation. Choosing the correct multi-tenancy approach is critical for scalability, security, and maintainability.

### 1.1 Multi-Tenancy Approaches Comparison

| Approach | Description | Pros | Cons |
|--------|-------------|------|------|
| **Shared Database + Shared Schema** | All tenants share the same database and tables, differentiated by a `tenant_id` column | Simple to implement, cost-effective, easy maintenance, good scalability | Risk of data leakage if tenant filtering fails, complex queries |
| **Shared Database + Separate Schema** | One database, but each tenant has its own schema | Better isolation than shared schema, moderate cost | Schema management complexity, migration overhead |
| **Separate Database per Tenant** | Each tenant has its own database | Maximum isolation, high security | High infrastructure cost, difficult maintenance, poor scalability |

### 1.2 Chosen Approach: Shared Database + Shared Schema

This project uses **Shared Database + Shared Schema** with a mandatory `tenant_id` column.

**Justification:**
- Cost-efficient for SaaS startups
- Easier to scale horizontally
- Centralized migrations and backups
- Widely used in real-world SaaS platforms (e.g., Jira, Notion)
- Strong tenant isolation can be enforced at API and database levels

Tenant isolation is achieved by:
- Mandatory `tenant_id` filtering in all queries
- Extracting `tenant_id` from JWT tokens
- Preventing client-side tenant manipulation

---

## 2. Technology Stack Justification

### Backend Framework: Node.js + Express.js
- Lightweight, fast, and non-blocking I/O
- Rich ecosystem and middleware support
- Easy integration with JWT, PostgreSQL, and Docker  
**Alternatives:** Django, Spring Boot

### Frontend Framework: React
- Component-based architecture
- Large ecosystem
- Easy state management and routing  
**Alternatives:** Angular, Vue

### Database: PostgreSQL
- Strong relational integrity
- Supports transactions and indexing
- Excellent for multi-tenant schemas  
**Alternatives:** MySQL, MongoDB

### Authentication: JWT (JSON Web Tokens)
- Stateless authentication
- Scalable and secure
- No server-side session storage required  
**Alternatives:** OAuth, Sessions

### Deployment & DevOps: Docker & Docker Compose
- Environment consistency
- One-command deployment
- Simplified evaluation and CI/CD  
**Alternatives:** Kubernetes (overkill for this scope)

---

## 3. Security Considerations

### 3.1 Data Isolation
- Every table includes `tenant_id`
- Queries are filtered using tenant_id from JWT
- Super admins have `tenant_id = NULL`

### 3.2 Authentication & Authorization
- JWT tokens with 24-hour expiry
- Role-based access control (RBAC)
- Middleware enforces permissions

### 3.3 Password Security
- Passwords hashed using bcrypt
- Salt rounds ≥ 10
- Plain text passwords never stored

### 3.4 API Security Measures
- Input validation
- Proper HTTP status codes
- Centralized error handling
- CORS configuration

### 3.5 Audit Logging
- All critical actions logged
- Tracks user, tenant, entity, and timestamp
- Helps in compliance and debugging

---

**Conclusion:**  
The selected architecture balances scalability, security, and cost-effectiveness, making it suitable for a production-ready multi-tenant SaaS platform.
