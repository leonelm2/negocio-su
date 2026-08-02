import { AppError } from '../utils/errors.js';
import { PurchaseRepository } from '../repositories/purchase.repository.js';
export class PurchaseService {
    repository;
    constructor(repository = new PurchaseRepository()) {
        this.repository = repository;
    }
    async list() {
        return this.repository.findAll();
    }
    async create(data) {
        const rawItems = Array.isArray(data.items) ? data.items : [];
        if (!rawItems.length) {
            throw new AppError('Debe incluir al menos un producto', 400);
        }
        const items = rawItems.map((item, index) => {
            const quantity = Number(item.quantity);
            const cost = Number(item.cost);
            if (!Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(cost) || cost < 0) {
                throw new AppError(`Item ${index + 1} inválido`, 400);
            }
            return {
                productId: item.productId ?? item.id ?? '',
                quantity,
                cost,
                subtotal: quantity * cost,
            };
        });
        const total = items.reduce((sum, item) => sum + item.subtotal, 0);
        return this.repository.create({
            supplierId: data.supplierId,
            total,
            items,
        });
    }
}
