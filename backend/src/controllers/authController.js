const pool = require("../db");
const { hashPassword, comparePassword } = require("../utils/password");
const { generateToken } = require("../utils/jwt");


// ================================
// REGISTER TENANT
// ================================
exports.registerTenant = async(req, res) => {
    const {
        tenantName,
        subdomain,
        adminEmail,
        adminPassword,
        adminFullName
    } = req.body;

    // 1️⃣ Basic validation
    if (!tenantName ||
        !subdomain ||
        !adminEmail ||
        !adminPassword ||
        !adminFullName
    ) {
        return res.status(400).json({
            success: false,
            message: "All fields are required"
        });
    }

    const client = await pool.connect();

    try {
        // 2️⃣ Start transaction
        await client.query("BEGIN");

        // 3️⃣ Check subdomain uniqueness
        const existingTenant = await client.query(
            "SELECT id FROM tenants WHERE subdomain = $1", [subdomain]
        );

        if (existingTenant.rows.length > 0) {
            await client.query("ROLLBACK");
            return res.status(409).json({
                success: false,
                message: "Subdomain already exists"
            });
        }

        // 4️⃣ Insert tenant
        const tenantResult = await client.query(
            `
      INSERT INTO tenants (name, subdomain, status, subscription_plan)
      VALUES ($1, $2, 'active', 'free')
      RETURNING id
      `, [tenantName, subdomain]
        );

        const tenantId = tenantResult.rows[0].id;

        // 5️⃣ Hash password
        const passwordHash = await hashPassword(adminPassword);

        // 6️⃣ Insert tenant admin user
        const userResult = await client.query(
            `
      INSERT INTO users (tenant_id, email, password_hash, full_name, role)
      VALUES ($1, $2, $3, $4, 'tenant_admin')
      RETURNING id, email, full_name, role
      `, [tenantId, adminEmail, passwordHash, adminFullName]
        );

        // 7️⃣ Commit transaction
        await client.query("COMMIT");

        return res.status(201).json({
            success: true,
            message: "Tenant registered successfully",
            data: {
                tenantId,
                adminUser: userResult.rows[0]
            }
        });

    } catch (error) {
        await client.query("ROLLBACK");
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    } finally {
        client.release();
    }
};


// ================================
// LOGIN (SUPER ADMIN + TENANT USERS)
// ================================
exports.login = async(req, res) => {
    const { email, password, tenantSubdomain } = req.body;

    // 1️⃣ Basic validation
    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required"
        });
    }

    try {
        // ==================================================
        // 🔥 SUPER ADMIN LOGIN (NO TENANT)
        // ==================================================
        const superAdminResult = await pool.query(
            `
      SELECT id, email, password_hash, full_name, role
      FROM users
      WHERE email = $1 AND role = 'super_admin'
      `, [email]
        );

        if (superAdminResult.rows.length > 0) {
            const superAdmin = superAdminResult.rows[0];

            const isPasswordValid = await comparePassword(
                password,
                superAdmin.password_hash
            );

            if (!isPasswordValid) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid credentials"
                });
            }

            const token = generateToken({
                userId: superAdmin.id,
                tenantId: null,
                role: "super_admin"
            });

            return res.status(200).json({
                success: true,
                message: "Super admin login successful",
                data: {
                    token,
                    user: {
                        id: superAdmin.id,
                        email: superAdmin.email,
                        full_name: superAdmin.full_name,
                        role: "super_admin"
                    }
                }
            });
        }

        // ==================================================
        // 🔹 TENANT ADMIN / USER LOGIN
        // ==================================================
        if (!tenantSubdomain) {
            return res.status(400).json({
                success: false,
                message: "Tenant subdomain is required"
            });
        }

        // 2️⃣ Find tenant
        const tenantResult = await pool.query(
            "SELECT id, status FROM tenants WHERE subdomain = $1", [tenantSubdomain]
        );

        if (tenantResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Tenant not found"
            });
        }

        const tenant = tenantResult.rows[0];

        if (tenant.status !== "active") {
            return res.status(403).json({
                success: false,
                message: "Tenant is not active"
            });
        }

        // 3️⃣ Find user in tenant
        const userResult = await pool.query(
            `
      SELECT id, email, password_hash, full_name, role
      FROM users
      WHERE email = $1 AND tenant_id = $2
      `, [email, tenant.id]
        );

        if (userResult.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        const user = userResult.rows[0];

        // 4️⃣ Compare password
        const isPasswordValid = await comparePassword(
            password,
            user.password_hash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        // 5️⃣ Generate token
        const token = generateToken({
            userId: user.id,
            tenantId: tenant.id,
            role: user.role
        });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    full_name: user.full_name,
                    role: user.role
                }
            }
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};