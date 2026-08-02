import { AppError } from '../utils/errors.js';
import { SaleRepository } from '../repositories/sale.repository.js';
export class SaleService {
    repository;
    constructor(repository = new SaleRepository()) {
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
            const price = Number(item.price);
            if (!Number.isFinite(quantity) || quantity <= 0 || !Number.isFinite(price) || price < 0) {
                throw new AppError(`Item ${index + 1} inválido`, 400);
            }
            return {
                productId: item.productId ?? item.id ?? '',
                quantity,
                price,
                subtotal: quantity * price,
            };
        });
        const total = items.reduce((sum, item) => sum + item.subtotal, 0);
        return this.repository.create({
            paymentMethod: data.paymentMethod ?? 'CASH',
            total,
            items,
        });
    }
}
