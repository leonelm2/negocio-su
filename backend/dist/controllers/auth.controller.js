import { AuthService } from '../services/auth.service.js';
export class AuthController {
    service;
    constructor(service = new AuthService()) {
        this.service = service;
    }
    login = async (req, res, next) => {
        try {
            const result = await this.service.login(req.body.username, req.body.password);
            res.json(result);
        }
        catch (error) {
            next(error);
        }
    };
    me = async (req, res, next) => {
        try {
            const userId = req.user.sub;
            const result = await this.service.me(userId);
            res.json(result);
        }
        catch (error) {
            next(error);
        }
    };
}
