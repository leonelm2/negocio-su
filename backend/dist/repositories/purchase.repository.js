import { prisma } from '../config/prisma.js';
import { shouldUseFallback, fallbackPurchases } from '../utils/fallback.js';
export class PurchaseRepository {
    async findAll() {
        try {
            return await prisma.purchase.findMany({ include: { items: true, supplier: true }, orderBy: { createdAt: 'desc' } });
        }
        catch (error) {
            if (shouldUseFallback(error))
                return fallbackPurchases;
            throw error;
        }
    }
    async create(data) {
        try {
            return await prisma.purchase.create({
                data: {
                    supplierId: data.supplierId ?? null,
                    userId: 'demo-user',
                    total: data.total,
                    items: {
                        create: data.items.map((item) => ({
                            productId: item.productId,
                            quantity: item.quantity,
                            cost: item.cost,
                            subtotal: item.subtotal,
                        })),
                    },
                },
                include: { items: true, supplier: true },
            });
        }
        catch (error) {
            if (shouldUseFallback(error)) {
                return {
                    id: `purchase-${Date.now()}`,
                    supplierId: data.supplierId ?? null,
                    total: data.total,
                    createdAt: new Date().toISOString(),
                    items: data.items.map((item, index) => ({ id: `purchase-item-${Date.now()}-${index}`, ...item })),
                    supplier: data.supplierId ? { id: data.supplierId, name: 'Proveedor' } : null,
                };
            }
            throw error;
        }
    }
}
