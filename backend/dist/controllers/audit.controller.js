import { AuditService } from '../services/audit.service.js';
export class AuditController {
    service;
    constructor(service = new AuditService()) {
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
}
