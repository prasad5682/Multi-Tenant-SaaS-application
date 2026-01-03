const express = require("express");
const router = express.Router();

const { authMiddleware } = require("../middleware/authMiddleware");
const requireRole = require("../middleware/requireRole");

const {
    createTask,
    listTasks,
    updateTaskStatus,
    updateTask,
} = require("../controllers/taskController");

// --------------------------------------
// CREATE TASK (tenant_admin + user)
// POST /projects/:projectId/tasks
// --------------------------------------
router.post(
    "/projects/:projectId/tasks",
    authMiddleware,
    requireRole("tenant_admin", "user"),
    createTask
);

// --------------------------------------
// LIST TASKS FOR A PROJECT (tenant_admin + user)
// GET /projects/:projectId/tasks
// --------------------------------------
router.get(
    "/projects/:projectId/tasks",
    authMiddleware,
    requireRole("tenant_admin", "user"),
    listTasks
);

// --------------------------------------
// UPDATE TASK STATUS (tenant_admin + user)
// PATCH /tasks/:taskId/status
// --------------------------------------
router.patch(
    "/tasks/:taskId/status",
    authMiddleware,
    requireRole("tenant_admin", "user"),
    updateTaskStatus
);

// --------------------------------------
// UPDATE FULL TASK (tenant_admin only)
// PUT /tasks/:taskId
// --------------------------------------
router.put(
    "/tasks/:taskId",
    authMiddleware,
    requireRole("tenant_admin"),
    updateTask
);

module.exports = router;