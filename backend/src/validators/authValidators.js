const { body } = require("express-validator");

exports.registerTenantValidator = [
    body("tenantName")
    .notEmpty().withMessage("Tenant name is required"),

    body("subdomain")
    .notEmpty().withMessage("Subdomain is required")
    .isLowercase().withMessage("Subdomain must be lowercase")
    .isAlphanumeric().withMessage("Subdomain must be alphanumeric"),

    body("adminEmail")
    .isEmail().withMessage("Valid email is required"),

    body("adminPassword")
    .isLength({ min: 8 }).withMessage("Password must be at least 8 characters"),

    body("adminFullName")
    .notEmpty().withMessage("Admin full name is required")
];

exports.loginValidator = [
    body("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email"),

    body("password")
    .notEmpty()
    .withMessage("Password is required"),

    // tenantSubdomain is OPTIONAL (required only for tenant users)
    body("tenantSubdomain")
    .optional()
    .isString()
    .withMessage("Tenant subdomain must be a string")
];