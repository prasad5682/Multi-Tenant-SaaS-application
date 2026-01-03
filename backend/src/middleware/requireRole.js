const AppError = require("../utils/AppError");

/**
 * Restrict access to specific roles
 * Usage: requireRole("tenant_admin")
 */
const requireRole = (...allowedRoles) => {
    return (req, res, next) => {
        const userRole = req.user.role;

        if (!allowedRoles.includes(userRole)) {
            return next(
                new AppError(
                    "You are not authorized to perform this action",
                    403
                )
            );
        }

        next();
    };
};

module.exports = requireRole;