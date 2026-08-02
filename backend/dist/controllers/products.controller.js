import { ProductService } from '../services/product.service.js';
export class ProductsController {
    service;
    constructor(service = new ProductService()) {
        this.service = service;
    }
    list = async (_req, res, next) => {
        try {
            const data = await this.service.list();
            res.json(data);
        }
        catch (error) {
            next(error);
        }
    };
    getById = async (req, res, next) => {
        try {
            const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
            const data = await this.service.getById(id);
            res.json(data);
        }
        catch (error) {
            next(error);
        }
    };
    create = async (req, res, next) => {
        try {
            const data = await this.service.create(req.body);
            res.status(201).json(data);
        }
        catch (error) {
            next(error);
        }
    };
    update = async (req, res, next) => {
        try {
            const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
            const data = await this.service.update(id, req.body);
            res.json(data);
        }
        catch (error) {
            next(error);
        }
    };
    delete = async (req, res, next) => {
        try {
            const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
            const data = await this.service.delete(id);
            res.json(data);
        }
        catch (error) {
            next(error);
        }
    };
}
