const { verifyToken } = require("../utils/jwt");

exports.authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    // 1️⃣ Check header exists
    if (!authHeader) {
        return res.status(401).json({
            success: false,
            message: "Authorization header missing"
        });
    }

    // 2️⃣ Check Bearer token
    const parts = authHeader.split(" ");

    if (parts.length !== 2 || parts[0] !== "Bearer") {
        return res.status(401).json({
            success: false,
            message: "Invalid authorization format"
        });
    }

    const token = parts[1];

    try {
        // 3️⃣ Verify token
        const decoded = verifyToken(token);

        // 4️⃣ Attach user info to request
        req.user = {
            userId: decoded.userId,
            tenantId: decoded.tenantId, // 🔥 THIS IS REQUIRED
            role: decoded.role,
            email: decoded.email
        };


        // 5️⃣ Continue request
        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};