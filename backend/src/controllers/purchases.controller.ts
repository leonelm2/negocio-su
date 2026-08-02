import { NextFunction, Request, Response } from 'express';
import { PurchaseService } from '../services/purchases.service.js';

export class PurchasesController {
  constructor(private service = new PurchaseService()) {}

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
