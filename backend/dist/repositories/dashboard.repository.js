import { prisma } from '../config/prisma.js';
import { fallbackDashboardSummary, shouldUseFallback } from '../utils/fallback.js';
export class DashboardRepository {
    async getSummary() {
        try {
            const [products, sales, suppliers, users] = await Promise.all([
                prisma.product.count(),
                prisma.sale.count(),
                prisma.supplier.count(),
                prisma.user.count(),
            ]);
            return { products, sales, suppliers, users };
        }
        catch (error) {
            if (shouldUseFallback(error))
                return fallbackDashboardSummary;
            throw error;
        }
    }
}
