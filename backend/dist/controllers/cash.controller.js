import { CashService } from '../services/cash.service.js';
export class CashController {
    service;
    constructor(service = new CashService()) {
        this.service = service;
    }
    open = async (req, res, next) => {
        try {
            const data = await this.service.open(req.body);
            res.status(201).json(data);
        }
        catch (error) {
            next(error);
        }
    };
    close = async (req, res, next) => {
        try {
            const data = await this.service.close(req.body);
            res.json(data);
        }
        catch (error) {
            next(error);
        }
    };
    getStatus = async (_req, res, next) => {
        try {
            const data = await this.service.getStatus();
            res.json(data);
        }
        catch (error) {
            next(error);
        }
    };
}
