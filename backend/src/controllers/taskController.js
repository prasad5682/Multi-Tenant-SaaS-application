const pool = require("../db");

// --------------------------------------
// CREATE TASK
// POST /projects/:projectId/tasks
// --------------------------------------
exports.createTask = async(req, res) => {
    const { projectId } = req.params;
    const { title, description, assigned_to } = req.body;
    const tenantId = req.user.tenantId;

    if (!title) {
        return res.status(400).json({
            success: false,
            message: "Task title is required",
        });
    }

    try {
        // Verify project belongs to tenant
        const projectCheck = await pool.query(
            "SELECT id FROM projects WHERE id = $1 AND tenant_id = $2", [projectId, tenantId]
        );

        if (projectCheck.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Project not found in this tenant",
            });
        }

        // Verify assigned user belongs to tenant (if provided)
        if (assigned_to) {
            const userCheck = await pool.query(
                "SELECT id FROM users WHERE id = $1 AND tenant_id = $2", [assigned_to, tenantId]
            );

            if (userCheck.rows.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Assigned user does not belong to this tenant",
                });
            }
        }

        const result = await pool.query(
            `
      INSERT INTO tasks (tenant_id, project_id, title, description, assigned_to)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, title, status, created_at
      `, [tenantId, projectId, title, description || null, assigned_to || null]
        );

        return res.status(201).json({
            success: true,
            message: "Task created successfully",
            data: result.rows[0],
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// --------------------------------------
// LIST TASKS FOR A PROJECT
// GET /projects/:projectId/tasks
// --------------------------------------
exports.listTasks = async(req, res) => {
    const { projectId } = req.params;
    const tenantId = req.user.tenantId;

    try {
        const result = await pool.query(
            `
      SELECT 
        t.id,
        t.title,
        t.description,
        t.status,
        t.created_at,
        u.full_name AS assigned_to_name
      FROM tasks t
      LEFT JOIN users u ON t.assigned_to = u.id
      WHERE t.project_id = $1 AND t.tenant_id = $2
      ORDER BY t.created_at DESC
      `, [projectId, tenantId]
        );

        return res.status(200).json({
            success: true,
            data: result.rows,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// --------------------------------------
// UPDATE TASK STATUS
// PATCH /tasks/:taskId/status
// --------------------------------------
exports.updateTaskStatus = async(req, res) => {
    const { taskId } = req.params;
    const { status } = req.body;
    const tenantId = req.user.tenantId;

    const allowedStatuses = ["todo", "in_progress", "done"];

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid task status",
        });
    }

    try {
        const result = await pool.query(
            `
      UPDATE tasks
      SET status = $1, updated_at = now()
      WHERE id = $2 AND tenant_id = $3
      RETURNING id, title, status
      `, [status, taskId, tenantId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Task not found in this tenant",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task status updated successfully",
            data: result.rows[0],
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// --------------------------------------
// UPDATE FULL TASK
// PUT /tasks/:taskId
// --------------------------------------
exports.updateTask = async(req, res) => {
    const { taskId } = req.params;
    const { title, description, assigned_to } = req.body;
    const tenantId = req.user.tenantId;

    try {
        const result = await pool.query(
            `
      UPDATE tasks
      SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        assigned_to = COALESCE($3, assigned_to),
        updated_at = now()
      WHERE id = $4 AND tenant_id = $5
      RETURNING id, title, description, status
      `, [title, description, assigned_to, taskId, tenantId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Task not found in this tenant",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task updated successfully",
            data: result.rows[0],
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};