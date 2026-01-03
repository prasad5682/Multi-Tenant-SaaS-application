const pool = require("../db");

/**
 * Audit logging service
 * This should NEVER break main API flow
 */
exports.logAudit = async({
    tenantId,
    userId,
    action,
    entity,
    entityId,
    metadata = {}
}) => {
    try {
        await pool.query(
            `
      INSERT INTO audit_logs
      (tenant_id, user_id, action, entity, entity_id, metadata)
      VALUES ($1, $2, $3, $4, $5, $6)
      `, [tenantId, userId, action, entity, entityId, metadata]
        );
    } catch (error) {
        // IMPORTANT: Never crash API because of audit failure
        console.error("Audit log failed:", error.message);
    }
};