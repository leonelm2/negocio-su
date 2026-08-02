import { NextFunction, Request, Response } from 'express';
import { AuditService } from '../services/audit.service.js';

export class AuditController {
  constructor(private service = new AuditService()) {}

  list = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.list();
      res.json(data);
    } catch (error) {
      next(error);
    }
  };
}