import { NextFunction, Request, Response } from 'express';
import { SaleService } from '../services/sales.service.js';

export class SalesController {
  constructor(private service = new SaleService()) {}

  list = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.list();
      res.json(data);
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.create(req.body);
      res.status(201).json(data);
    } catch (error) {
      next(error);
    }
  };
}
