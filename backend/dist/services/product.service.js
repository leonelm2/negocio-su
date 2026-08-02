import { AppError } from '../utils/errors.js';
import { ProductRepository } from '../repositories/product.repository.js';
export class ProductService {
    repository;
    constructor(repository = new ProductRepository()) {
        this.repository = repository;
    }
    async list() {
        return this.repository.findAll();
    }
    async getById(id) {
        const product = await this.repository.findById(id);
        if (!product)
            throw new AppError('Producto no encontrado', 404);
        return product;
    }
    async create(data) {
        return this.repository.create({ ...data, active: data.active ?? true });
    }
    async update(id, data) {
        await this.getById(id);
        return this.repository.update(id, data);
    }
    async delete(id) {
        await this.getById(id);
        return this.repository.delete(id);
    }
}
