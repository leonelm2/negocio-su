import { prisma } from '../config/prisma.js';
import { fallbackSuppliers, shouldUseFallback } from '../utils/fallback.js';
export class SupplierRepository {
    async findAll() {
        try {
            return await prisma.supplier.findMany({ orderBy: { name: 'asc' } });
        }
        catch (error) {
            if (shouldUseFallback(error))
                return fallbackSuppliers;
            throw error;
        }
    }
    async create(data) {
        return prisma.supplier.create({ data });
    }
    async update(id, data) {
        return prisma.supplier.update({ where: { id }, data });
    }
    async delete(id) {
        return prisma.supplier.delete({ where: { id } });
    }
}
