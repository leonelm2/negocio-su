import { StockService } from '../services/stock.service.js';
export class StockController {
    service;
    constructor(service = new StockService()) {
        this.service = service;
    }
    adjust = async (req, res, next) => {
        try {
            const data = await this.service.adjust(req.body);
            res.status(201).json(data);
        }
        catch (error) {
            next(error);
        }
    };
}
