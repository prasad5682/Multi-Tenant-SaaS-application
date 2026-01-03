const express = require("express");
const router = express.Router();

const { authMiddleware } = require("../middleware/authMiddleware");
const requireRole = require("../middleware/requireRole");

const {
    createUser,
    listUsers,
    deactivateUser,
    updateUserRole
} = require("../controllers/userController");

// CREATE USER (tenant_admin only)
router.post(
    "/",
    authMiddleware,
    requireRole("tenant_admin"),
    createUser
);

// LIST USERS (tenant_admin only)
router.get(
    "/",
    authMiddleware,
    requireRole("tenant_admin"),
    listUsers
);

// DEACTIVATE USER (tenant_admin only)
router.patch(
    "/:id/deactivate",
    authMiddleware,
    requireRole("tenant_admin"),
    deactivateUser
);

router.patch(
    "/:id/role",
    authMiddleware,
    requireRole("tenant_admin"),
    updateUserRole
);


module.exports = router;