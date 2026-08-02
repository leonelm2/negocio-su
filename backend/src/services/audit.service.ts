import { AuditRepository } from '../repositories/audit.repository.js';

export class AuditService {
  constructor(private repository = new AuditRepository()) {}

  async list() {
    return this.repository.findAll();
  }
}