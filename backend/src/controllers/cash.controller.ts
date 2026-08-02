import { NextFunction, Request, Response } from 'express';
import { CashService } from '../services/cash.service.js';

export class CashController {
  constructor(private service = new CashService()) {}

  open = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.open(req.body);
      res.status(201).json(data);
    } catch (error) {
      next(error);
    }
  };

  close = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.close(req.body);
      res.json(data);
    } catch (error) {
      next(error);
    }
  };

  getStatus = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.getStatus();
      res.json(data);
    } catch (error) {
      next(error);
    }
  };
}
