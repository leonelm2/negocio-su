import { AppError } from '../utils/errors.js';
import { StockRepository } from '../repositories/stock.repository.js';
export class StockService {
    repository;
    constructor(repository = new StockRepository()) {
        this.repository = repository;
    }
    async adjust(data) {
        const productId = data.productId;
        const quantity = Number(data.quantity);
        const reason = data.reason ?? 'Ajuste manual';
        if (!productId)
            throw new AppError('Producto requerido', 400);
        if (!Number.isFinite(quantity) || quantity <= 0)
            throw new AppError('Cantidad inválida', 400);
        return this.repository.adjust({ productId, quantity, reason });
    }
}
