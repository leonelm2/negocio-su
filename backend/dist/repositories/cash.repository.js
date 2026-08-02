import { prisma } from '../config/prisma.js';
import { shouldUseFallback } from '../utils/fallback.js';
export class CashRepository {
    async open(data) {
        try {
            const opened = await prisma.cashRegister.create({
                data: {
                    openedById: 'demo-user',
                    openingAmount: data.openingAmount,
                    status: 'OPEN',
                },
            });
            return { success: true, register: opened };
        }
        catch (error) {
            if (shouldUseFallback(error)) {
                return { success: true, register: { id: 'cash-1', openingAmount: data.openingAmount, status: 'OPEN' } };
            }
            throw error;
        }
    }
    async close(data) {
        try {
            const current = await prisma.cashRegister.findFirst({ where: { status: 'OPEN' }, orderBy: { openedAt: 'desc' } });
            if (!current)
                return { success: false, message: 'No hay caja abierta' };
            const updated = await prisma.cashRegister.update({
                where: { id: current.id },
                data: {
                    countedAmount: data.countedAmount,
                    expectedAmount: current.openingAmount,
                    difference: Number(data.countedAmount) - Number(current.openingAmount),
                    status: 'CLOSED',
                    closedAt: new Date(),
                },
            });
            return { success: true, register: updated };
        }
        catch (error) {
            if (shouldUseFallback(error)) {
                return { success: true, register: { id: 'cash-1', countedAmount: data.countedAmount, status: 'CLOSED' } };
            }
            throw error;
        }
    }
    async getStatus() {
        try {
            const current = await prisma.cashRegister.findFirst({ where: { status: 'OPEN' }, orderBy: { openedAt: 'desc' } });
            return { opened: Boolean(current), register: current };
        }
        catch (error) {
            if (shouldUseFallback(error)) {
                return { opened: false, register: null };
            }
            throw error;
        }
    }
}
