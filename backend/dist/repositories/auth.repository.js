import { prisma } from '../config/prisma.js';
import { fallbackUser, shouldUseFallback } from '../utils/fallback.js';
export class AuthRepository {
    async findByUsername(username) {
        try {
            return await prisma.user.findUnique({ where: { username } });
        }
        catch (error) {
            if (shouldUseFallback(error)) {
                return username === fallbackUser.username ? fallbackUser : null;
            }
            throw error;
        }
    }
}
