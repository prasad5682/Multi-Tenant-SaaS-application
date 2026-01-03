const pool = require("../db");
const AppError = require("../utils/AppError");

/**
 * LIST ALL TENANTS
 */
exports.listTenants = async(req, res, next) => {
    try {
        const result = await pool.query(`
      SELECT
        id,
        name,
        subdomain,
        status,
        subscription_plan,
        max_users,
        max_projects,
        created_at
      FROM tenants
      ORDER BY created_at DESC
    `);

        res.json({
            success: true,
            data: result.rows
        });
    } catch (err) {
        next(err);
    }
};

/**
 * UPDATE TENANT STATUS (active / suspended)
 */
exports.updateTenantStatus = async(req, res, next) => {
    const { status } = req.body;
    const tenantId = req.params.id;

    if (!["active", "suspended"].includes(status)) {
        return next(new AppError("Invalid tenant status", 400));
    }

    const result = await pool.query(
        `
    UPDATE tenants
    SET status = $1, updated_at = now()
    WHERE id = $2
    RETURNING id, name, status
    `, [status, tenantId]
    );

    if (result.rows.length === 0) {
        return next(new AppError("Tenant not found", 404));
    }

    res.json({
        success: true,
        message: "Tenant status updated",
        data: result.rows[0]
    });
};

/**
 * UPDATE TENANT SUBSCRIPTION PLAN
 */
exports.updateTenantPlan = async(req, res, next) => {
    const { plan } = req.body;
    const tenantId = req.params.id;

    const plans = {
        free: { max_users: 5, max_projects: 3 },
        pro: { max_users: 25, max_projects: 15 },
        enterprise: { max_users: 100, max_projects: 50 }
    };

    if (!plans[plan]) {
        return next(new AppError("Invalid subscription plan", 400));
    }

    const { max_users, max_projects } = plans[plan];

    const result = await pool.query(
        `
    UPDATE tenants
    SET
      subscription_plan = $1,
      max_users = $2,
      max_projects = $3,
      updated_at = now()
    WHERE id = $4
    RETURNING id, name, subscription_plan
    `, [plan, max_users, max_projects, tenantId]
    );

    if (result.rows.length === 0) {
        return next(new AppError("Tenant not found", 404));
    }

    res.json({
        success: true,
        message: "Subscription plan updated",
        data: result.rows[0]
    });
};