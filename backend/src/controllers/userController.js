const pool = require("../db");
const { hashPassword } = require("../utils/password");
const AppError = require("../utils/AppError");
const { logAudit } = require("../services/auditService");

/**
 * CREATE USER
 * tenant_admin only
 * Enforces max_users subscription limit
 */
exports.createUser = async(req, res, next) => {
    const { email, password, full_name, role } = req.body;
    const tenantId = req.user.tenantId;
    const creatorId = req.user.userId;

    // 1️⃣ Basic validation
    if (!email || !password || !full_name || !role) {
        return next(new AppError("All fields are required", 400));
    }

    if (!["user", "tenant_admin"].includes(role)) {
        return next(new AppError("Invalid role", 400));
    }

    try {
        // 🔐 2️⃣ SUBSCRIPTION LIMIT CHECK (FIRST)
        const tenantResult = await pool.query(
            "SELECT max_users FROM tenants WHERE id = $1", [tenantId]
        );

        const maxUsers = tenantResult.rows[0].max_users;

        const userCountResult = await pool.query(
            "SELECT COUNT(*) FROM users WHERE tenant_id = $1 AND is_active IS NOT FALSE", [tenantId]
        );

        const currentUsers = parseInt(userCountResult.rows[0].count, 10);

        if (maxUsers !== null && currentUsers >= maxUsers) {
            await logAudit({
                tenantId,
                userId: creatorId,
                action: "USER_CREATE_BLOCKED",
                entity: "user",
                entityId: null,
                metadata: {
                    reason: "Max users limit reached",
                    currentUsers,
                    maxUsers
                }
            });

            return next(
                new AppError(
                    "User limit reached for your subscription plan",
                    403
                )
            );
        }

        // 3️⃣ EMAIL UNIQUENESS CHECK (SECOND)
        const existingUser = await pool.query(
            "SELECT id FROM users WHERE email = $1 AND tenant_id = $2", [email, tenantId]
        );

        if (existingUser.rows.length > 0) {
            return next(
                new AppError("User already exists in this tenant", 409)
            );
        }

        // 4️⃣ Hash password
        const passwordHash = await hashPassword(password);

        // 5️⃣ Insert user
        const result = await pool.query(
            `
      INSERT INTO users (tenant_id, email, password_hash, full_name, role)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, email, full_name, role, is_active
      `, [tenantId, email, passwordHash, full_name, role]
        );

        // 6️⃣ Audit success
        await logAudit({
            tenantId,
            userId: creatorId,
            action: "USER_CREATED",
            entity: "user",
            entityId: result.rows[0].id,
            metadata: {
                email,
                role
            }
        });

        return res.status(201).json({
            success: true,
            message: "User created successfully",
            data: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};

/**
 * LIST USERS
 * Any authenticated user in tenant
 */
exports.listUsers = async(req, res, next) => {
    const tenantId = req.user.tenantId;

    try {
        const result = await pool.query(
            `
      SELECT id, email, full_name, role, is_active, created_at
      FROM users
      WHERE tenant_id = $1
      ORDER BY created_at DESC
      `, [tenantId]
        );

        return res.status(200).json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        next(error);
    }
};

/**
 * DEACTIVATE USER (Soft delete)
 * tenant_admin only
 */
exports.deactivateUser = async(req, res, next) => {
    const userId = req.params.id;
    const tenantId = req.user.tenantId;
    const actorId = req.user.userId;

    // Prevent self-deactivation
    if (userId === actorId) {
        return next(
            new AppError("You cannot deactivate yourself", 403)
        );
    }

    try {
        const result = await pool.query(
            `
      UPDATE users
      SET is_active = false, updated_at = now()
      WHERE id = $1 AND tenant_id = $2
      RETURNING id, email, full_name, role, is_active
      `, [userId, tenantId]
        );

        if (result.rows.length === 0) {
            return next(
                new AppError("User not found in this tenant", 404)
            );
        }

        // Audit log
        await logAudit({
            tenantId,
            userId: actorId,
            action: "USER_DEACTIVATED",
            entity: "user",
            entityId: userId,
            metadata: {
                email: result.rows[0].email
            }
        });

        return res.status(200).json({
            success: true,
            message: "User deactivated successfully",
            data: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};

/**
 * UPDATE USER ROLE
 * tenant_admin only
 */
exports.updateUserRole = async(req, res, next) => {
    const userId = req.params.id;
    const { role } = req.body;
    const tenantId = req.user.tenantId;
    const actorId = req.user.userId;

    // 1️⃣ Validate role
    if (!["user", "tenant_admin"].includes(role)) {
        return next(new AppError("Invalid role", 400));
    }

    // 2️⃣ Prevent self role change
    if (userId === actorId) {
        return next(
            new AppError("You cannot change your own role", 403)
        );
    }

    try {
        // 3️⃣ Update role
        const result = await pool.query(
            `
            UPDATE users
            SET role = $1, updated_at = now()
            WHERE id = $2 AND tenant_id = $3
            RETURNING id, email, full_name, role
            `, [role, userId, tenantId]
        );

        if (result.rows.length === 0) {
            return next(
                new AppError("User not found in this tenant", 404)
            );
        }

        // 4️⃣ Audit log
        await logAudit({
            tenantId,
            userId: actorId,
            action: "USER_ROLE_UPDATED",
            entity: "user",
            entityId: userId,
            metadata: {
                newRole: role
            }
        });

        return res.status(200).json({
            success: true,
            message: "User role updated successfully",
            data: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};

// module.exports = {
//     createUser,
//     listUsers,
//     deactivateUser,
//     updateUserRole
// };