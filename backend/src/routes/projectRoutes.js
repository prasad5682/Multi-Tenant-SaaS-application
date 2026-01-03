const express = require("express");
const router = express.Router();

const { authMiddleware } = require("../middleware/authMiddleware");
const requireRole = require("../middleware/requireRole");

const {
    createProject,
    listProjects,
    archiveProject,
    deleteProject
} = require("../controllers/projectController");

// CREATE PROJECT (tenant_admin only)
router.post(
    "/",
    authMiddleware,
    requireRole("tenant_admin"),
    createProject
);

// LIST PROJECTS (any authenticated user)
router.get(
    "/",
    authMiddleware,
    listProjects
);

// ARCHIVE PROJECT (tenant_admin only)
router.patch(
    "/:id/archive",
    authMiddleware,
    requireRole("tenant_admin"),
    archiveProject
);

router.delete(
    "/:id",
    authMiddleware,
    requireRole("tenant_admin"),
    deleteProject
);


module.exports = router;