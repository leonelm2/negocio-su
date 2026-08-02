import { prisma } from '../config/prisma.js';
import { fallbackAuditLogs, shouldUseFallback } from '../utils/fallback.js';
export class AuditRepository {
    async findAll() {
        try {
            return await prisma.auditLog.findMany({ include: { user: true }, orderBy: { createdAt: 'desc' } });
        }
        catch (error) {
            if (shouldUseFallback(error))
                return fallbackAuditLogs;
            throw error;
        }
    }
}
