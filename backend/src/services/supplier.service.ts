import { AppError } from '../utils/errors.js';
import { SupplierRepository } from '../repositories/supplier.repository.js';

export class SupplierService {
  constructor(private repository = new SupplierRepository()) {}

  async list() {
    return this.repository.findAll();
  }

  async create(data: any) {
    return this.repository.create(data);
  }

  async update(id: string, data: any) {
    const existing = await this.repository.findAll();
    if (!existing.some((item: any) => item.id === id)) throw new AppError('Proveedor no encontrado', 404);
    return this.repository.update(id, data);
  }

  async delete(id: string) {
    const existing = await this.repository.findAll();
    if (!existing.some((item: any) => item.id === id)) throw new AppError('Proveedor no encontrado', 404);
    return this.repository.delete(id);
  }
}