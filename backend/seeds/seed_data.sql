-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -------------------------------
-- SUPER ADMIN
-- -------------------------------
INSERT INTO users (id, tenant_id, email, password_hash, full_name, role)
VALUES (
    gen_random_uuid(),
    NULL,
    'superadmin@system.com',
    '$2b$10$7Qz1O9V3m0xQkZlB5kK6Y.6V8qU5Y8ZyCqZP4YdKpQxZ6fM1J9O6K', -- Admin@123
    'Super Admin',
    'super_admin'
);

-- -------------------------------
-- TENANT: Demo Company
-- -------------------------------
INSERT INTO tenants (id, name, subdomain, status, subscription_plan, max_users, max_projects)
VALUES (
    gen_random_uuid(),
    'Demo Company',
    'demo',
    'active',
    'pro',
    25,
    15
);

-- -------------------------------
-- TENANT ADMIN
-- -------------------------------
INSERT INTO users (id, tenant_id, email, password_hash, full_name, role)
SELECT
    gen_random_uuid(),
    t.id,
    'admin@demo.com',
    '$2b$10$8M4ZC4bF9n9M0f2X3KQxueA9b9mZPpHnZC6pH5D3nK8E8J9JZCz7W', -- Demo@123
    'Demo Admin',
    'tenant_admin'
FROM tenants t WHERE t.subdomain = 'demo';

-- -------------------------------
-- REGULAR USERS
-- -------------------------------
INSERT INTO users (id, tenant_id, email, password_hash, full_name, role)
SELECT gen_random_uuid(), t.id, 'user1@demo.com',
'$2b$10$E0X2J7mHq9p8zF3X0D7yC.OzZ9U4QH4ZLZ5xJ7k8Qn0YV7N1p8R5y', -- User@123
'Demo User One', 'user'
FROM tenants t WHERE t.subdomain = 'demo';

INSERT INTO users (id, tenant_id, email, password_hash, full_name, role)
SELECT gen_random_uuid(), t.id, 'user2@demo.com',
'$2b$10$E0X2J7mHq9p8zF3X0D7yC.OzZ9U4QH4ZLZ5xJ7k8Qn0YV7N1p8R5y', -- User@123
'Demo User Two', 'user'
FROM tenants t WHERE t.subdomain = 'demo';

-- -------------------------------
-- PROJECTS
-- -------------------------------
INSERT INTO projects (id, tenant_id, name, description)
SELECT gen_random_uuid(), t.id, 'Project Alpha', 'First demo project'
FROM tenants t WHERE t.subdomain = 'demo';

INSERT INTO projects (id, tenant_id, name, description)
SELECT gen_random_uuid(), t.id, 'Project Beta', 'Second demo project'
FROM tenants t WHERE t.subdomain = 'demo';

-- -------------------------------
-- TASKS (5 total)
-- -------------------------------
INSERT INTO tasks (id, project_id, tenant_id, title, priority)
SELECT gen_random_uuid(), p.id, p.tenant_id, 'Task 1', 'high'
FROM projects p LIMIT 1;

INSERT INTO tasks (id, project_id, tenant_id, title)
SELECT gen_random_uuid(), p.id, p.tenant_id, 'Task 2'
FROM projects p LIMIT 1;

INSERT INTO tasks (id, project_id, tenant_id, title)
SELECT gen_random_uuid(), p.id, p.tenant_id, 'Task 3'
FROM projects p OFFSET 1 LIMIT 1;

INSERT INTO tasks (id, project_id, tenant_id, title)
SELECT gen_random_uuid(), p.id, p.tenant_id, 'Task 4'
FROM projects p OFFSET 1 LIMIT 1;

INSERT INTO tasks (id, project_id, tenant_id, title)
SELECT gen_random_uuid(), p.id, p.tenant_id, 'Task 5'
FROM projects p OFFSET 1 LIMIT 1;
