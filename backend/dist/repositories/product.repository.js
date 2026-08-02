import { prisma } from '../config/prisma.js';
import { fallbackProducts, shouldUseFallback } from '../utils/fallback.js';
export class ProductRepository {
    async findAll() {
        try {
            return await prisma.product.findMany({ include: { category: true }, orderBy: { name: 'asc' } });
        }
        catch (error) {
            if (shouldUseFallback(error))
                return fallbackProducts;
            throw error;
        }
    }
    async findById(id) {
        try {
            return await prisma.product.findUnique({ where: { id }, include: { category: true } });
        }
        catch (error) {
            if (shouldUseFallback(error))
                return fallbackProducts.find((product) => product.id === id) ?? null;
            throw error;
        }
    }
    async create(data) {
        return prisma.product.create({ data });
    }
    async update(id, data) {
        return prisma.product.update({ where: { id }, data });
    }
    async delete(id) {
        return prisma.product.delete({ where: { id } });
    }
}
