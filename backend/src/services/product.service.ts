import { AppError } from '../utils/errors.js';
import { ProductRepository } from '../repositories/product.repository.js';

export class ProductService {
  constructor(private repository = new ProductRepository()) {}

  async list() {
    return this.repository.findAll();
  }

  async getById(id: string) {
    const product = await this.repository.findById(id);
    if (!product) throw new AppError('Producto no encontrado', 404);
    return product;
  }

  async create(data: any) {
    return this.repository.create({ ...data, active: data.active ?? true });
  }

  async update(id: string, data: any) {
    await this.getById(id);
    return this.repository.update(id, data);
  }

  async delete(id: string) {
    await this.getById(id);
    return this.repository.delete(id);
  }
}