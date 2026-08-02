import { AuditRepository } from '../repositories/audit.repository.js';
export class AuditService {
    repository;
    constructor(repository = new AuditRepository()) {
        this.repository = repository;
    }
    async list() {
        return this.repository.findAll();
    }
}
