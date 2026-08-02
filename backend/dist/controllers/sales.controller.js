import { SaleService } from '../services/sales.service.js';
export class SalesController {
    service;
    constructor(service = new SaleService()) {
        this.service = service;
    }
    list = async (_req, res, next) => {
        try {
            const data = await this.service.list();
            res.json(data);
        }
        catch (error) {
            next(error);
        }
    };
    create = async (req, res, next) => {
        try {
            const data = await this.service.create(req.body);
            res.status(201).json(data);
        }
        catch (error) {
            next(error);
        }
    };
}
