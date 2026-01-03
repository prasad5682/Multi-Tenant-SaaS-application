const pool = require("../db");
const AppError = require("../utils/AppError");
const { logAudit } = require("../services/auditService");

/**
 * CREATE PROJECT
 * Enforces max_projects subscription limit
 */
exports.createProject = async(req, res, next) => {
    const { name, description } = req.body;
    const tenantId = req.user.tenantId;
    const userId = req.user.userId;

    // 1️⃣ Validation
    if (!name) {
        return next(new AppError("Project name is required", 400));
    }

    try {
        // 🔐 2️⃣ SUBSCRIPTION LIMIT CHECK (FIRST)
        const tenantResult = await pool.query(
            "SELECT max_projects FROM tenants WHERE id = $1", [tenantId]
        );

        const maxProjects = tenantResult.rows[0].max_projects;

        const projectCountResult = await pool.query(
            "SELECT COUNT(*) FROM projects WHERE tenant_id = $1", [tenantId]
        );

        const currentProjects = parseInt(
            projectCountResult.rows[0].count,
            10
        );

        if (maxProjects !== null && currentProjects >= maxProjects) {
            await logAudit({
                tenantId,
                userId,
                action: "PROJECT_CREATE_BLOCKED",
                entity: "project",
                entityId: null,
                metadata: {
                    reason: "Max projects limit reached",
                    currentProjects,
                    maxProjects
                }
            });

            return next(
                new AppError(
                    "Project limit reached for your subscription plan",
                    403
                )
            );
        }

        // 3️⃣ Insert project
        const result = await pool.query(
            `
      INSERT INTO projects (tenant_id, name, description, created_by)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, description, status, created_at
      `, [tenantId, name, description || null, userId]
        );

        // 4️⃣ Audit success
        await logAudit({
            tenantId,
            userId,
            action: "PROJECT_CREATED",
            entity: "project",
            entityId: result.rows[0].id,
            metadata: {
                projectName: name
            }
        });

        return res.status(201).json({
            success: true,
            message: "Project created successfully",
            data: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};

/**
 * LIST PROJECTS
 * Any authenticated user in tenant
 */
exports.listProjects = async(req, res, next) => {
    const tenantId = req.user.tenantId;

    try {
        const result = await pool.query(
            `
      SELECT 
        p.id,
        p.name,
        p.description,
        p.status,
        p.created_at,
        u.full_name AS created_by
      FROM projects p
      LEFT JOIN users u ON p.created_by = u.id
      WHERE p.tenant_id = $1
      ORDER BY p.created_at DESC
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
 * ARCHIVE PROJECT
 * tenant_admin or project creator
 */
exports.archiveProject = async(req, res, next) => {
    const projectId = req.params.id;
    const tenantId = req.user.tenantId;
    const userId = req.user.userId;

    try {
        const result = await pool.query(
            `
      UPDATE projects
      SET status = 'archived', updated_at = now()
      WHERE id = $1 AND tenant_id = $2
      RETURNING id, name, status
      `, [projectId, tenantId]
        );

        if (result.rows.length === 0) {
            return next(
                new AppError("Project not found in this tenant", 404)
            );
        }

        // Audit log
        await logAudit({
            tenantId,
            userId,
            action: "PROJECT_ARCHIVED",
            entity: "project",
            entityId: projectId,
            metadata: {
                projectName: result.rows[0].name
            }
        });

        return res.status(200).json({
            success: true,
            message: "Project archived successfully",
            data: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};

exports.deleteProject = async(req, res) => {
    const { id } = req.params;
    const tenantId = req.user.tenantId;

    try {
        const result = await pool.query(
            `
      DELETE FROM projects
      WHERE id = $1 AND tenant_id = $2
      RETURNING id, name
      `, [id, tenantId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Project deleted successfully",
            data: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};