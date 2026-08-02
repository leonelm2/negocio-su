import { NextFunction, Request, Response } from 'express';
import { DashboardService } from '../services/dashboard.service.js';

export class DashboardController {
  constructor(private service = new DashboardService()) {}

  summary = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.getSummary();
      res.json(data);
    } catch (error) {
      next(error);
    }
  };
}