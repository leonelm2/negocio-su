import { AppError } from '../utils/errors.js';
import { SupplierRepository } from '../repositories/supplier.repository.js';
export class SupplierService {
    repository;
    constructor(repository = new SupplierRepository()) {
        this.repository = repository;
    }
    async list() {
        return this.repository.findAll();
    }
    async create(data) {
        return this.repository.create(data);
    }
    async update(id, data) {
        const existing = await this.repository.findAll();
        if (!existing.some((item) => item.id === id))
            throw new AppError('Proveedor no encontrado', 404);
        return this.repository.update(id, data);
    }
    async delete(id) {
        const existing = await this.repository.findAll();
        if (!existing.some((item) => item.id === id))
            throw new AppError('Proveedor no encontrado', 404);
        return this.repository.delete(id);
    }
}
