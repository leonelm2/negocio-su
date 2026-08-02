import { prisma } from '../config/prisma.js';
import { shouldUseFallback, createFallbackSale, fallbackSales } from '../utils/fallback.js';
export class SaleRepository {
    async findAll() {
        try {
            return await prisma.sale.findMany({ include: { items: true }, orderBy: { createdAt: 'desc' } });
        }
        catch (error) {
            if (shouldUseFallback(error))
                return fallbackSales;
            throw error;
        }
    }
    async create(data) {
        try {
            return await prisma.sale.create({
                data: {
                    paymentMethod: data.paymentMethod ?? 'CASH',
                    total: data.total,
                    userId: 'demo-user',
                    items: {
                        create: data.items.map((item) => ({
                            productId: item.productId,
                            quantity: item.quantity,
                            price: item.price,
                            subtotal: item.subtotal,
                        })),
                    },
                },
                include: { items: true },
            });
        }
        catch (error) {
            if (shouldUseFallback(error)) {
                return createFallbackSale({
                    paymentMethod: data.paymentMethod ?? 'CASH',
                    total: data.total,
                    items: data.items,
                });
            }
            throw error;
        }
    }
}
