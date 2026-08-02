import { prisma } from '../config/prisma.js';
import { shouldUseFallback } from '../utils/fallback.js';
export class StockRepository {
    async adjust(data) {
        try {
            const product = await prisma.product.findUnique({ where: { id: data.productId } });
            if (!product)
                throw new Error('Product not found');
            const updated = await prisma.product.update({
                where: { id: data.productId },
                data: { currentStock: product.currentStock + data.quantity },
            });
            return {
                success: true,
                product: updated,
                reason: data.reason,
            };
        }
        catch (error) {
            if (shouldUseFallback(error)) {
                return {
                    success: true,
                    product: { id: data.productId, currentStock: 0 },
                    reason: data.reason,
                };
            }
            throw error;
        }
    }
}
