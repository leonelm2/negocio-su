import { prisma } from '../config/prisma.js';
import { fallbackProducts, shouldUseFallback } from '../utils/fallback.js';

export class ProductRepository {
  async findAll() {
    try {
      return await prisma.product.findMany({ include: { category: true }, orderBy: { name: 'asc' } });
    } catch (error) {
      if (shouldUseFallback(error)) return fallbackProducts;
      throw error;
    }
  }

  async findById(id: string) {
    try {
      return await prisma.product.findUnique({ where: { id }, include: { category: true } });
    } catch (error) {
      if (shouldUseFallback(error)) return fallbackProducts.find((product) => product.id === id) ?? null;
      throw error;
    }
  }

  async create(data: any) {
    return prisma.product.create({ data });
  }

  async update(id: string, data: any) {
    return prisma.product.update({ where: { id }, data });
  }

  async delete(id: string) {
    return prisma.product.delete({ where: { id } });
  }
}