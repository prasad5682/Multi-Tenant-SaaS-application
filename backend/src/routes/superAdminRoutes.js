const express = require("express");
const router = express.Router();

const { authMiddleware } = require("../middleware/authMiddleware");
const requireRole = require("../middleware/requireRole");

const {
    listTenants,
    updateTenantStatus,
    updateTenantPlan
} = require("../controllers/superAdminController");

// LIST ALL TENANTS
router.get(
    "/tenants",
    authMiddleware,
    requireRole("super_admin"),
    listTenants
);

// ACTIVATE / SUSPEND TENANT
router.patch(
    "/tenants/:id/status",
    authMiddleware,
    requireRole("super_admin"),
    updateTenantStatus
);

// UPDATE SUBSCRIPTION PLAN
router.patch(
    "/tenants/:id/plan",
    authMiddleware,
    requireRole("super_admin"),
    updateTenantPlan
);

module.exports = router;