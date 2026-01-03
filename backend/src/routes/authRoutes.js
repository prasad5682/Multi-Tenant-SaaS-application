const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/authMiddleware");

const { requireRole } = require("../middleware/roleMiddleware");
const { registerTenantValidator } =
require("../validators/authValidators");

const { validateRequest } =
require("../middleware/validationMiddleware");
const { loginValidator } =
require("../validators/authValidators");





const {
    registerTenant,
    login
} = require("../controllers/authController");

router.post(
    "/register-tenant",
    registerTenantValidator,
    validateRequest,
    registerTenant
);

router.post(
    "/login",
    loginValidator,
    validateRequest,
    login
);

router.get("/me", authMiddleware, (req, res) => {
    res.json({
        success: true,
        data: req.user
    });
});


router.get(
    "/admin-only",
    authMiddleware,
    requireRole(["tenant_admin"]),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome Tenant Admin"
        });
    }
);


module.exports = router;