import { NextFunction, Request, Response } from 'express';
import { StockService } from '../services/stock.service.js';

export class StockController {
  constructor(private service = new StockService()) {}

  adjust = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.adjust(req.body);
      res.status(201).json(data);
    } catch (error) {
      next(error);
    }
  };
}
