import { DashboardRepository } from '../repositories/dashboard.repository.js';

export class DashboardService {
  constructor(private repository = new DashboardRepository()) {}

  async getSummary() {
    return this.repository.getSummary();
  }
}