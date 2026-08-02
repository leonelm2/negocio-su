import { AppError } from '../utils/errors.js';
import { CashRepository } from '../repositories/cash.repository.js';
export class CashService {
    repository;
    constructor(repository = new CashRepository()) {
        this.repository = repository;
    }
    async open(data) {
        const openingAmount = Number(data.openingAmount);
        if (!Number.isFinite(openingAmount) || openingAmount < 0) {
            throw new AppError('Monto de apertura inválido', 400);
        }
        return this.repository.open({ openingAmount });
    }
    async close(data) {
        const countedAmount = Number(data.countedAmount);
        if (!Number.isFinite(countedAmount) || countedAmount < 0) {
            throw new AppError('Monto de cierre inválido', 400);
        }
        return this.repository.close({ countedAmount });
    }
    async getStatus() {
        return this.repository.getStatus();
    }
}
