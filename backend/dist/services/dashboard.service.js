import { DashboardRepository } from '../repositories/dashboard.repository.js';
export class DashboardService {
    repository;
    constructor(repository = new DashboardRepository()) {
        this.repository = repository;
    }
    async getSummary() {
        return this.repository.getSummary();
    }
}
