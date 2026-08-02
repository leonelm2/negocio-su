import { DashboardService } from '../services/dashboard.service.js';
export class DashboardController {
    service;
    constructor(service = new DashboardService()) {
        this.service = service;
    }
    summary = async (_req, res, next) => {
        try {
            const data = await this.service.getSummary();
            res.json(data);
        }
        catch (error) {
            next(error);
        }
    };
}
