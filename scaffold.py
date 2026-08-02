from pathlib import Path

root = Path(r'C:\Users\Docente\Documents\negocio-su')

files = {}

files['package.json'] = '''{
  "name": "negocio-su",
  "private": true,
  "workspaces": ["backend", "frontend"],
  "scripts": {
    "dev": "npm run dev --workspace backend"
  }
}
'''

files['backend/package.json'] = '''{
  "name": "backend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc -p tsconfig.json"
  },
  "dependencies": {
    "@prisma/client": "^6.1.0",
    "bcrypt": "^5.4.1",
    "compression": "^1.7.0",
    "cors": "^2.8.0",
    "dotenv": "^16.0.1",
    "express": "^4.21.0",
    "helmet": "^8.0.1",
    "jsonwebtoken": "^9.0.1",
    "morgan": "^1.10.0",
    "prisma": "^6.1.0",
    "pino": "^9.0.0",
    "pino-pretty": "^13.0.0",
    "zod": "^3.24.0"
  },
  "devDependencies": {
    "@types/bcrypt": "^5.4.0",
    "@types/compression": "^1.7.0",
    "@types/cors": "^2.8.0",
    "@types/express": "^5.0.0",
    "@types/jsonwebtoken": "^9.0.0",
    "@types/morgan": "^1.10.0",
    "@types/node": "^22.10.0",
    "tsx": "^4.19.0",
    "typescript": "^5.7.0"
  }
}
'''

files['backend/tsconfig.json'] = '''{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "rootDir": "src",
    "outDir": "dist",
    "strict": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "types": ["node"]
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
'''

files['backend/.env.example'] = '''PORT=4000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/negocio_su?schema=public
JWT_SECRET=negocio-su-super-secret
JWT_EXPIRES_IN=8h
'''

files['backend/src/config/env.ts'] = '''import dotenv from 'dotenv';

dotenv.config({ path: './.env' });

export const env = {
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/negocio_su?schema=public',
  jwtSecret: process.env.JWT_SECRET ?? 'negocio-su-super-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '8h',
};
'''

files['backend/src/config/prisma.ts'] = '''import { PrismaClient } from '@prisma/client';

declare global {
  var prisma: PrismaClient | undefined;
}

export const prisma = globalThis.prisma ?? new PrismaClient({ log: ['error', 'warn'] });

if (process.env.NODE_ENV !== 'production') {
  globalThis.prisma = prisma;
}
'''

files['backend/src/utils/logger.ts'] = '''import pino from 'pino';

export const logger = pino({
  transport: process.env.NODE_ENV !== 'production' ? { target: 'pino-pretty', options: { colorize: true } } : undefined,
});
'''

files['backend/src/utils/hash.ts'] = '''import bcrypt from 'bcrypt';

export const hashPassword = async (plain: string) => bcrypt.hash(plain, 10);
export const comparePassword = async (plain: string, hash: string) => bcrypt.compare(plain, hash);
'''

files['backend/src/utils/jwt.ts'] = '''import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const signToken = (payload: object) => jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
export const verifyToken = (token: string) => jwt.verify(token, env.jwtSecret);
'''

files['backend/src/utils/errors.ts'] = '''export class AppError extends Error {
  constructor(message: string, public statusCode: number = 500) {
    super(message);
    this.name = 'AppError';
  }
}
'''

files['backend/src/dto/auth.dto.ts'] = '''import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(4),
});

export const createUserSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(4),
  fullName: z.string().min(2),
  role: z.enum(['ADMIN', 'EMPLOYEE']).default('EMPLOYEE'),
});
'''

files['backend/src/middlewares/auth.middleware.ts'] = '''import { NextFunction, Request, Response } from 'express';
import { verifyToken } from '../utils/jwt.js';
import { AppError } from '../utils/errors.js';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return next(new AppError('Unauthorized', 401));
  }

  try {
    const token = authHeader.split(' ')[1];
    const payload = verifyToken(token) as { sub: string; role: string };
    (req as any).user = payload;
    next();
  } catch {
    next(new AppError('Invalid or expired token', 401));
  }
};
'''

files['backend/src/middlewares/error.middleware.ts'] = '''import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/errors.js';

export const errorMiddleware = (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  console.error(err);
  return res.status(500).json({ message: 'Internal server error' });
};
'''

files['backend/src/middlewares/validate.middleware.ts'] = '''import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';
import { AppError } from '../utils/errors.js';

export const validateMiddleware = (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return next(new AppError(result.error.errors[0]?.message ?? 'Invalid payload', 400));
  }
  req.body = result.data;
  next();
};
'''

files['backend/src/repositories/auth.repository.ts'] = '''import { prisma } from '../config/prisma.js';

export class AuthRepository {
  async findByUsername(username: string) {
    return prisma.user.findUnique({ where: { username } });
  }
}
'''

files['backend/src/repositories/product.repository.ts'] = '''import { prisma } from '../config/prisma.js';

export class ProductRepository {
  async findAll() {
    return prisma.product.findMany({ include: { category: true }, orderBy: { name: 'asc' } });
  }

  async findById(id: string) {
    return prisma.product.findUnique({ where: { id }, include: { category: true } });
  }

  async create(data: any) {
    return prisma.product.create({ data });
  }

  async update(id: string, data: any) {
    return prisma.product.update({ where: { id }, data });
  }

  async delete(id: string) {
    return prisma.product.delete({ where: { id } });
  }
}
'''

files['backend/src/repositories/supplier.repository.ts'] = '''import { prisma } from '../config/prisma.js';

export class SupplierRepository {
  async findAll() {
    return prisma.supplier.findMany({ orderBy: { name: 'asc' } });
  }

  async create(data: any) {
    return prisma.supplier.create({ data });
  }

  async update(id: string, data: any) {
    return prisma.supplier.update({ where: { id }, data });
  }

  async delete(id: string) {
    return prisma.supplier.delete({ where: { id } });
  }
}
'''

files['backend/src/repositories/sale.repository.ts'] = '''import { prisma } from '../config/prisma.js';

export class SaleRepository {
  async createSale(data: any) {
    return prisma.sale.create({ data, include: { items: true } });
  }

  async findAll() {
    return prisma.sale.findMany({ include: { items: true, user: true }, orderBy: { createdAt: 'desc' } });
  }
}
'''

files['backend/src/repositories/purchase.repository.ts'] = '''import { prisma } from '../config/prisma.js';

export class PurchaseRepository {
  async createPurchase(data: any) {
    return prisma.purchase.create({ data, include: { items: true } });
  }
}
'''

files['backend/src/repositories/dashboard.repository.ts'] = '''import { prisma } from '../config/prisma.js';

export class DashboardRepository {
  async getSummary() {
    const [products, sales, suppliers, users] = await Promise.all([
      prisma.product.count(),
      prisma.sale.count(),
      prisma.supplier.count(),
      prisma.user.count(),
    ]);

    return { products, sales, suppliers, users };
  }
}
'''

files['backend/src/repositories/audit.repository.ts'] = '''import { prisma } from '../config/prisma.js';

export class AuditRepository {
  async create(data: any) {
    return prisma.auditLog.create({ data });
  }

  async findAll() {
    return prisma.auditLog.findMany({ include: { user: true }, orderBy: { createdAt: 'desc' } });
  }
}
'''

files['backend/src/services/auth.service.ts'] = '''import { AppError } from '../utils/errors.js';
import { comparePassword, hashPassword } from '../utils/hash.js';
import { signToken } from '../utils/jwt.js';
import { AuthRepository } from '../repositories/auth.repository.js';
import { prisma } from '../config/prisma.js';

export class AuthService {
  constructor(private repository = new AuthRepository()) {}

  async login(username: string, password: string) {
    const user = await this.repository.findByUsername(username);
    if (!user) throw new AppError('Credenciales inválidas', 401);

    const isValid = await comparePassword(password, user.passwordHash);
    if (!isValid) throw new AppError('Credenciales inválidas', 401);

    const token = signToken({ sub: user.id, role: user.role });
    return { token, user: { id: user.id, username: user.username, fullName: user.fullName, role: user.role } };
  }

  async me(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, username: true, fullName: true, role: true, active: true } });
    if (!user) throw new AppError('Usuario no encontrado', 404);
    return user;
  }

  async createUser(data: { username: string; password: string; fullName: string; role: 'ADMIN' | 'EMPLOYEE' }) {
    const passwordHash = await hashPassword(data.password);
    const user = await prisma.user.create({ data: { ...data, passwordHash } });
    return user;
  }
}
'''

files['backend/src/services/product.service.ts'] = '''import { AppError } from '../utils/errors.js';
import { ProductRepository } from '../repositories/product.repository.js';

export class ProductService {
  constructor(private repository = new ProductRepository()) {}

  async list() {
    return this.repository.findAll();
  }

  async getById(id: string) {
    const product = await this.repository.findById(id);
    if (!product) throw new AppError('Producto no encontrado', 404);
    return product;
  }

  async create(data: any) {
    return this.repository.create({ ...data, active: data.active ?? true });
  }

  async update(id: string, data: any) {
    await this.getById(id);
    return this.repository.update(id, data);
  }

  async delete(id: string) {
    await this.getById(id);
    return this.repository.delete(id);
  }
}
'''

files['backend/src/services/supplier.service.ts'] = '''import { AppError } from '../utils/errors.js';
import { SupplierRepository } from '../repositories/supplier.repository.js';

export class SupplierService {
  constructor(private repository = new SupplierRepository()) {}

  async list() {
    return this.repository.findAll();
  }

  async create(data: any) {
    return this.repository.create(data);
  }

  async update(id: string, data: any) {
    const existing = await this.repository.findAll();
    if (!existing.some((item: any) => item.id === id)) throw new AppError('Proveedor no encontrado', 404);
    return this.repository.update(id, data);
  }

  async delete(id: string) {
    const existing = await this.repository.findAll();
    if (!existing.some((item: any) => item.id === id)) throw new AppError('Proveedor no encontrado', 404);
    return this.repository.delete(id);
  }
}
'''

files['backend/src/services/sale.service.ts'] = '''import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/errors.js';

export class SaleService {
  async create(data: any, userId: string) {
    const { items, paymentMethod } = data;
    if (!items?.length) throw new AppError('La venta debe incluir productos', 400);

    return prisma.$transaction(async (tx) => {
      const createdSale = await tx.sale.create({ data: { userId, paymentMethod, total: 0 } });
      let total = 0;
      for (const item of items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product) throw new AppError('Producto no encontrado', 404);
        if ((product.currentStock ?? 0) < item.quantity) throw new AppError(`Stock insuficiente para ${product.name}`, 400);
        await tx.product.update({ where: { id: item.productId }, data: { currentStock: product.currentStock - item.quantity } });
        total += Number(product.salePrice) * item.quantity;
        await tx.saleItem.create({ data: { saleId: createdSale.id, productId: item.productId, quantity: item.quantity, price: product.salePrice, subtotal: Number(product.salePrice) * item.quantity } });
      }

      return tx.sale.update({ where: { id: createdSale.id }, data: { total } });
    });
  }
}
'''

files['backend/src/services/purchase.service.ts'] = '''import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/errors.js';

export class PurchaseService {
  async create(data: any, userId: string) {
    const { items, supplierId } = data;
    if (!items?.length) throw new AppError('La compra debe incluir productos', 400);

    return prisma.$transaction(async (tx) => {
      const createdPurchase = await tx.purchase.create({ data: { supplierId, userId, total: 0 } });
      let total = 0;
      for (const item of items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product) throw new AppError('Producto no encontrado', 404);
        const nextStock = (product.currentStock ?? 0) + item.quantity;
        await tx.product.update({ where: { id: item.productId }, data: { currentStock: nextStock } });
        total += Number(item.cost ?? product.purchaseCost) * item.quantity;
        await tx.purchaseItem.create({ data: { purchaseId: createdPurchase.id, productId: item.productId, quantity: item.quantity, cost: item.cost ?? product.purchaseCost, subtotal: Number(item.cost ?? product.purchaseCost) * item.quantity } });
      }

      return tx.purchase.update({ where: { id: createdPurchase.id }, data: { total } });
    });
  }
}
'''

files['backend/src/services/dashboard.service.ts'] = '''import { DashboardRepository } from '../repositories/dashboard.repository.js';

export class DashboardService {
  constructor(private repository = new DashboardRepository()) {}

  async getSummary() {
    return this.repository.getSummary();
  }
}
'''

files['backend/src/services/audit.service.ts'] = '''import { AuditRepository } from '../repositories/audit.repository.js';

export class AuditService {
  constructor(private repository = new AuditRepository()) {}

  async list() {
    return this.repository.findAll();
  }
}
'''

files['backend/src/controllers/auth.controller.ts'] = '''import { NextFunction, Request, Response } from 'express';
import { AuthService } from '../services/auth.service.js';

export class AuthController {
  constructor(private service = new AuthService()) {}

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.service.login(req.body.username, req.body.password);
      res.json(result);
    } catch (error) {
      next(error);
    }
  };

  me = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as any).user.sub;
      const result = await this.service.me(userId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  };
}
'''

files['backend/src/controllers/products.controller.ts'] = '''import { NextFunction, Request, Response } from 'express';
import { ProductService } from '../services/product.service.js';

export class ProductsController {
  constructor(private service = new ProductService()) {}

  list = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.list();
      res.json(data);
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.getById(req.params.id);
      res.json(data);
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.create(req.body);
      res.status(201).json(data);
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.update(req.params.id, req.body);
      res.json(data);
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.delete(req.params.id);
      res.json(data);
    } catch (error) {
      next(error);
    }
  };
}
'''

files['backend/src/controllers/suppliers.controller.ts'] = '''import { NextFunction, Request, Response } from 'express';
import { SupplierService } from '../services/supplier.service.js';

export class SuppliersController {
  constructor(private service = new SupplierService()) {}

  list = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.list();
      res.json(data);
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.create(req.body);
      res.status(201).json(data);
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.update(req.params.id, req.body);
      res.json(data);
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.delete(req.params.id);
      res.json(data);
    } catch (error) {
      next(error);
    }
  };
}
'''

files['backend/src/controllers/sales.controller.ts'] = '''import { NextFunction, Request, Response } from 'express';
import { SaleService } from '../services/sale.service.js';

export class SalesController {
  constructor(private service = new SaleService()) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as any).user.sub;
      const data = await this.service.create(req.body, userId);
      res.status(201).json(data);
    } catch (error) {
      next(error);
    }
  };
}
'''

files['backend/src/controllers/purchases.controller.ts'] = '''import { NextFunction, Request, Response } from 'express';
import { PurchaseService } from '../services/purchase.service.js';

export class PurchasesController {
  constructor(private service = new PurchaseService()) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as any).user.sub;
      const data = await this.service.create(req.body, userId);
      res.status(201).json(data);
    } catch (error) {
      next(error);
    }
  };
}
'''

files['backend/src/controllers/dashboard.controller.ts'] = '''import { NextFunction, Request, Response } from 'express';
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
'''

files['backend/src/controllers/audit.controller.ts'] = '''import { NextFunction, Request, Response } from 'express';
import { AuditService } from '../services/audit.service.js';

export class AuditController {
  constructor(private service = new AuditService()) {}

  list = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.list();
      res.json(data);
    } catch (error) {
      next(error);
    }
  };
}
'''

files['backend/src/routes/auth.routes.ts'] = '''import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validateMiddleware } from '../middlewares/validate.middleware.js';
import { loginSchema } from '../dto/auth.dto.js';

const router = Router();
const controller = new AuthController();

router.post('/login', validateMiddleware(loginSchema), controller.login);
router.get('/me', authMiddleware, controller.me);

export default router;
'''

files['backend/src/routes/index.ts'] = '''import { Router } from 'express';
import authRoutes from './auth.routes.js';
import productsRoutes from './products.routes.js';
import suppliersRoutes from './suppliers.routes.js';
import salesRoutes from './sales.routes.js';
import purchasesRoutes from './purchases.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import auditRoutes from './audit.routes.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();
router.use('/auth', authRoutes);
router.use('/products', authMiddleware, productsRoutes);
router.use('/suppliers', authMiddleware, suppliersRoutes);
router.use('/sales', authMiddleware, salesRoutes);
router.use('/purchases', authMiddleware, purchasesRoutes);
router.use('/dashboard', authMiddleware, dashboardRoutes);
router.use('/audit', authMiddleware, auditRoutes);

export default router;
'''

files['backend/src/routes/products.routes.ts'] = '''import { Router } from 'express';
import { ProductsController } from '../controllers/products.controller.js';

const router = Router();
const controller = new ProductsController();

router.get('/', controller.list);
router.post('/', controller.create);
router.get('/:id', controller.getById);
router.put('/:id', controller.update);
router.delete('/:id', controller.delete);

export default router;
'''

files['backend/src/routes/suppliers.routes.ts'] = '''import { Router } from 'express';
import { SuppliersController } from '../controllers/suppliers.controller.js';

const router = Router();
const controller = new SuppliersController();

router.get('/', controller.list);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.delete);

export default router;
'''

files['backend/src/routes/sales.routes.ts'] = '''import { Router } from 'express';
import { SalesController } from '../controllers/sales.controller.js';

const router = Router();
const controller = new SalesController();

router.post('/', controller.create);

export default router;
'''

files['backend/src/routes/purchases.routes.ts'] = '''import { Router } from 'express';
import { PurchasesController } from '../controllers/purchases.controller.js';

const router = Router();
const controller = new PurchasesController();

router.post('/', controller.create);

export default router;
'''

files['backend/src/routes/dashboard.routes.ts'] = '''import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller.js';

const router = Router();
const controller = new DashboardController();

router.get('/summary', controller.summary);

export default router;
'''

files['backend/src/routes/audit.routes.ts'] = '''import { Router } from 'express';
import { AuditController } from '../controllers/audit.controller.js';

const router = Router();
const controller = new AuditController();

router.get('/', controller.list);

export default router;
'''

files['backend/src/app.ts'] = '''import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import apiRoutes from './routes/index.js';
import { errorMiddleware } from './middlewares/error.middleware.js';

const app = express();
app.use(helmet());
app.use(cors());
app.use(compression());
app.use(morgan('dev'));
app.use(express.json());
app.use('/api', apiRoutes);
app.use(errorMiddleware);

export default app;
'''

files['backend/src/server.ts'] = '''import { env } from './config/env.js';
import app from './app.js';
import { logger } from './utils/logger.js';

app.listen(env.port, () => {
  logger.info(`API listening on http://localhost:${env.port}`);
});
'''

files['backend/prisma/schema.prisma'] = '''generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  ADMIN
  EMPLOYEE
}

enum PaymentMethod {
  CASH
  TRANSFER
}

enum MovementType {
  SALE
  PURCHASE
  STOCK_ADJUSTMENT
  CASH_CLOSURE
}

enum AuditAction {
  LOGIN
  CREATE
  UPDATE
  DELETE
  CASH_CLOSE
}

model User {
  id            String         @id @default(cuid())
  username      String         @unique
  passwordHash  String
  fullName      String
  role          Role           @default(EMPLOYEE)
  active        Boolean        @default(true)
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt
  sales         Sale[]
  purchases     Purchase[]
  auditLogs     AuditLog[]
  cashRegisters CashRegister[]

  @@map("users")
}

model Category {
  id        String    @id @default(cuid())
  name      String    @unique
  slug      String    @unique
  products  Product[]
  createdAt DateTime  @default(now())

  @@map("categories")
}

model Product {
  id             String            @id @default(cuid())
  name           String
  categoryId     String?
  category       Category?         @relation(fields: [categoryId], references: [id])
  brand          String?
  salePrice      Decimal           @db.Decimal(10, 2)
  purchaseCost   Decimal           @db.Decimal(10, 2)
  currentStock   Int               @default(0)
  minimumStock   Int               @default(5)
  barcode        String?
  active         Boolean           @default(true)
  createdAt      DateTime          @default(now())
  updatedAt      DateTime          @updatedAt
  saleItems      SaleItem[]
  purchaseItems  PurchaseItem[]
  stockMovements StockMovement[]
  adjustments    StockAdjustment[]

  @@map("products")
}

model Supplier {
  id            String     @id @default(cuid())
  name          String
  phone         String?
  address       String?
  observations  String?
  active        Boolean    @default(true)
  createdAt     DateTime   @default(now())
  updatedAt     DateTime   @updatedAt
  purchases     Purchase[]

  @@map("suppliers")
}

model Purchase {
  id         String          @id @default(cuid())
  supplierId String?
  supplier   Supplier?       @relation(fields: [supplierId], references: [id])
  userId     String
  user       User            @relation(fields: [userId], references: [id])
  total      Decimal         @db.Decimal(10, 2)
  createdAt  DateTime        @default(now())
  items      PurchaseItem[]

  @@map("purchases")
}

model PurchaseItem {
  id         String   @id @default(cuid())
  purchaseId String
  purchase   Purchase @relation(fields: [purchaseId], references: [id])
  productId  String
  product    Product  @relation(fields: [productId], references: [id])
  quantity   Int
  cost       Decimal  @db.Decimal(10, 2)
  subtotal   Decimal  @db.Decimal(10, 2)
  createdAt  DateTime @default(now())

  @@map("purchase_items")
}

model Sale {
  id            String      @id @default(cuid())
  userId        String
  user          User        @relation(fields: [userId], references: [id])
  paymentMethod PaymentMethod
  total         Decimal     @db.Decimal(10, 2)
  createdAt     DateTime    @default(now())
  items         SaleItem[]

  @@map("sales")
}

model SaleItem {
  id        String   @id @default(cuid())
  saleId    String
  sale      Sale     @relation(fields: [saleId], references: [id])
  productId String
  product   Product  @relation(fields: [productId], references: [id])
  quantity  Int
  price     Decimal  @db.Decimal(10, 2)
  subtotal  Decimal  @db.Decimal(10, 2)
  createdAt DateTime @default(now())

  @@map("sale_items")
}

model StockMovement {
  id           String        @id @default(cuid())
  productId    String
  product      Product       @relation(fields: [productId], references: [id])
  userId       String?
  movementType MovementType
  quantity     Int
  reason       String?
  createdAt    DateTime      @default(now())

  @@map("stock_movements")
}

model StockAdjustment {
  id              String   @id @default(cuid())
  productId       String
  product         Product  @relation(fields: [productId], references: [id])
  userId          String?
  adjustmentType  String
  quantity        Int
  reason          String?
  createdAt       DateTime @default(now())

  @@map("stock_adjustments")
}

model CashRegister {
  id            String    @id @default(cuid())
  openedById    String
  openedBy      User      @relation(fields: [openedById], references: [id])
  openedAt      DateTime  @default(now())
  closedAt      DateTime?
  openingAmount Decimal   @db.Decimal(10, 2)
  expectedAmount Decimal?  @db.Decimal(10, 2)
  countedAmount Decimal?  @db.Decimal(10, 2)
  difference    Decimal?  @db.Decimal(10, 2)
  status        String    @default("OPEN")

  @@map("cash_registers")
}

model AuditLog {
  id        String      @id @default(cuid())
  userId    String?
  user      User?       @relation(fields: [userId], references: [id])
  action    AuditAction
  entity    String
  entityId  String?
  details   String?
  ipAddress String?
  device    String?
  createdAt DateTime    @default(now())

  @@map("audit_logs")
}
'''

files['backend/prisma/seed.ts'] = '''import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('123456', 10);
  await prisma.user.upsert({
    where: { username: 'pachi' },
    update: {},
    create: { username: 'pachi', passwordHash, fullName: 'Pachi', role: 'ADMIN' },
  });

  await prisma.user.upsert({
    where: { username: 'emilce' },
    update: {},
    create: { username: 'emilce', passwordHash, fullName: 'Emilce', role: 'EMPLOYEE' },
  });

  await prisma.category.upsert({
    where: { slug: 'gaseosas' },
    update: {},
    create: { name: 'Gaseosas', slug: 'gaseosas' },
  });

  await prisma.product.createMany({
    data: [
      { name: 'Coca Cola 1.5L', brand: 'Coca Cola', salePrice: 2500, purchaseCost: 1800, currentStock: 20, minimumStock: 5, active: true },
      { name: 'Mogul', brand: 'Arcor', salePrice: 800, purchaseCost: 500, currentStock: 10, minimumStock: 3, active: true },
    ],
    skipDuplicates: true,
  });
}

main().finally(() => prisma.$disconnect());
'''

files['backend/prisma/migrations/20260801000000_init/migration.sql'] = '''CREATE TYPE "Role" AS ENUM ('ADMIN', 'EMPLOYEE');
CREATE TYPE "PaymentMethod" AS ENUM ('CASH', 'TRANSFER');
CREATE TYPE "MovementType" AS ENUM ('SALE', 'PURCHASE', 'STOCK_ADJUSTMENT', 'CASH_CLOSURE');
CREATE TYPE "AuditAction" AS ENUM ('LOGIN', 'CREATE', 'UPDATE', 'DELETE', 'CASH_CLOSE');

CREATE TABLE "users" (
  "id" TEXT NOT NULL,
  "username" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "fullName" TEXT NOT NULL,
  "role" "Role" NOT NULL DEFAULT 'EMPLOYEE',
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "categories" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "products" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "categoryId" TEXT,
  "brand" TEXT,
  "salePrice" DECIMAL(10,2) NOT NULL,
  "purchaseCost" DECIMAL(10,2) NOT NULL,
  "currentStock" INTEGER NOT NULL DEFAULT 0,
  "minimumStock" INTEGER NOT NULL DEFAULT 5,
  "barcode" TEXT,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "suppliers" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "phone" TEXT,
  "address" TEXT,
  "observations" TEXT,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "suppliers_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "purchases" (
  "id" TEXT NOT NULL,
  "supplierId" TEXT,
  "userId" TEXT NOT NULL,
  "total" DECIMAL(10,2) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "purchases_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "purchase_items" (
  "id" TEXT NOT NULL,
  "purchaseId" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "quantity" INTEGER NOT NULL,
  "cost" DECIMAL(10,2) NOT NULL,
  "subtotal" DECIMAL(10,2) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "purchase_items_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "sales" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "paymentMethod" "PaymentMethod" NOT NULL,
  "total" DECIMAL(10,2) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "sales_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "sale_items" (
  "id" TEXT NOT NULL,
  "saleId" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "quantity" INTEGER NOT NULL,
  "price" DECIMAL(10,2) NOT NULL,
  "subtotal" DECIMAL(10,2) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "sale_items_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "stock_movements" (
  "id" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "userId" TEXT,
  "movementType" "MovementType" NOT NULL,
  "quantity" INTEGER NOT NULL,
  "reason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "stock_movements_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "stock_adjustments" (
  "id" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "userId" TEXT,
  "adjustmentType" TEXT NOT NULL,
  "quantity" INTEGER NOT NULL,
  "reason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "stock_adjustments_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "cash_registers" (
  "id" TEXT NOT NULL,
  "openedById" TEXT NOT NULL,
  "openedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "closedAt" TIMESTAMP(3),
  "openingAmount" DECIMAL(10,2) NOT NULL,
  "expectedAmount" DECIMAL(10,2),
  "countedAmount" DECIMAL(10,2),
  "difference" DECIMAL(10,2),
  "status" TEXT NOT NULL DEFAULT 'OPEN',
  CONSTRAINT "cash_registers_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "audit_logs" (
  "id" TEXT NOT NULL,
  "userId" TEXT,
  "action" "AuditAction" NOT NULL,
  "entity" TEXT NOT NULL,
  "entityId" TEXT,
  "details" TEXT,
  "ipAddress" TEXT,
  "device" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "users_username_key" ON "users"("username");
CREATE UNIQUE INDEX "categories_name_key" ON "categories"("name");
CREATE UNIQUE INDEX "categories_slug_key" ON "categories"("slug");

ALTER TABLE "products" ADD CONSTRAINT "products_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "suppliers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "purchase_items" ADD CONSTRAINT "purchase_items_purchaseId_fkey" FOREIGN KEY ("purchaseId") REFERENCES "purchases"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "purchase_items" ADD CONSTRAINT "purchase_items_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "sales" ADD CONSTRAINT "sales_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "sale_items" ADD CONSTRAINT "sale_items_saleId_fkey" FOREIGN KEY ("saleId") REFERENCES "sales"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "sale_items" ADD CONSTRAINT "sale_items_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "stock_adjustments" ADD CONSTRAINT "stock_adjustments_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "cash_registers" ADD CONSTRAINT "cash_registers_openedById_fkey" FOREIGN KEY ("openedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
'''

files['frontend/package.json'] = '''{
  "name": "frontend",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build"
  },
  "dependencies": {
    "@hookform/resolvers": "^3.0.0",
    "@tanstack/react-query": "^5.0.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-hook-form": "^7.0.0",
    "react-router-dom": "^6.21.0",
    "recharts": "^2.9.0",
    "zod": "^3.24.0",
    "lucide-react": "^0.468.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.1",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.3.1",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.49",
    "tailwindcss": "^3.4.1",
    "typescript": "^5.7.0",
    "vite": "^5.4.10"
  }
}
'''

files['frontend/tsconfig.json'] = '''{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx"
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
'''

files['frontend/tsconfig.node.json'] = '''{
  "compilerOptions": {
    "composite": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
'''

files['frontend/vite.config.ts'] = '''import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': 'http://localhost:4000' } },
});
'''

files['frontend/index.html'] = '''<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Negocio Su</title>
  </head>
  <body class="bg-slate-950">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
'''

files['frontend/postcss.config.js'] = '''export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
'''

files['frontend/tailwind.config.js'] = '''/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: {} },
  plugins: [],
};
'''

files['frontend/src/main.tsx'] = '''import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);
'''

files['frontend/src/App.tsx'] = '''import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProductsPage from './pages/ProductsPage';
import SalesPage from './pages/SalesPage';
import InventoryPage from './pages/InventoryPage';
import CashPage from './pages/CashPage';
import SuppliersPage from './pages/SuppliersPage';
import AuditPage from './pages/AuditPage';
import { AuthProvider, useAuth } from './features/auth/AuthContext';

function ProtectedRoute({ children }: { children: React.ReactElement }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<DashboardPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="sales" element={<SalesPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="cash" element={<CashPage />} />
        <Route path="suppliers" element={<SuppliersPage />} />
        <Route path="audit" element={<AuditPage />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
'''

files['frontend/src/index.css'] = '''@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  color-scheme: dark;
  font-family: Inter, system-ui, sans-serif;
}

body {
  margin: 0;
  min-height: 100vh;
  background: #020617;
  color: #f8fafc;
}
'''

files['frontend/src/lib/api.ts'] = '''const baseUrl = import.meta.env.VITE_API_URL ?? '/api';

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const token = localStorage.getItem('token');
  const headers = new Headers(init?.headers);
  headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(`${baseUrl}${path}`, { ...init, headers });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Error inesperado' }));
    throw new Error(error.message || 'Error inesperado');
  }
  return response.json() as Promise<T>;
}
'''

files['frontend/src/features/auth/AuthContext.tsx'] = '''import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '../../lib/api';

interface User { id: string; username: string; fullName: string; role: string; }
interface AuthContextValue { user: User | null; login: (username: string, password: string) => Promise<void>; logout: () => void; }

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    api<User>('/auth/me').then(setUser).catch(() => localStorage.removeItem('token'));
  }, []);

  const login = async (username: string, password: string) => {
    const response = await api<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    localStorage.setItem('token', response.token);
    setUser(response.user);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const value = useMemo(() => ({ user, login, logout }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
'''

files['frontend/src/components/Layout.tsx'] = '''import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingBag, Boxes, CircleDollarSign, Truck, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';

const navigation = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/products', label: 'Productos', icon: Package },
  { to: '/sales', label: 'Ventas', icon: ShoppingBag },
  { to: '/inventory', label: 'Stock', icon: Boxes },
  { to: '/cash', label: 'Caja', icon: CircleDollarSign },
  { to: '/suppliers', label: 'Proveedores', icon: Truck },
  { to: '/audit', label: 'Auditoría', icon: ShieldCheck },
];

export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="flex min-h-screen flex-col lg:flex-row">
        <aside className="w-full border-b border-slate-800 bg-slate-900/80 p-4 lg:w-72 lg:border-b-0 lg:border-r">
          <div className="mb-6">
            <h1 className="text-xl font-semibold">Negocio Su</h1>
            <p className="text-sm text-slate-400">Kiosco · control completo</p>
          </div>
          <nav className="space-y-2">
            {navigation.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${isActive ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800/70 hover:text-white'}`}>
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>
          <button onClick={logout} className="mt-8 flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300">
            <LogOut size={16} /> Cerrar sesión
          </button>
        </aside>
        <main className="flex-1 p-4 lg:p-8">
          <header className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Panel principal</p>
              <h2 className="text-2xl font-semibold">Bienvenido, {user?.fullName ?? 'usuario'}</h2>
            </div>
          </header>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
'''

files['frontend/src/pages/LoginPage.tsx'] = '''import { useState } from 'react';
import { useAuth } from '../features/auth/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const [username, setUsername] = useState('pachi');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login(username, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
        <h1 className="mb-2 text-2xl font-semibold">Negocio Su</h1>
        <p className="mb-6 text-sm text-slate-400">Ingreso seguro para kiosco</p>
        <label className="mb-2 block text-sm text-slate-300">Usuario</label>
        <input value={username} onChange={(e) => setUsername(e.target.value)} className="mb-4 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2" />
        <label className="mb-2 block text-sm text-slate-300">Contraseña</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mb-4 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2" />
        {error ? <p className="mb-4 text-sm text-red-400">{error}</p> : null}
        <button className="w-full rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white">Ingresar</button>
      </form>
    </div>
  );
}
'''

files['frontend/src/pages/DashboardPage.tsx'] = '''import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

interface Summary { products: number; sales: number; suppliers: number; users: number; }

export default function DashboardPage() {
  const { data } = useQuery({ queryKey: ['summary'], queryFn: () => api<Summary>('/dashboard/summary') });
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <p className="text-sm text-slate-400">Productos</p>
        <p className="mt-2 text-3xl font-semibold">{data?.products ?? 0}</p>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <p className="text-sm text-slate-400">Ventas</p>
        <p className="mt-2 text-3xl font-semibold">{data?.sales ?? 0}</p>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <p className="text-sm text-slate-400">Proveedores</p>
        <p className="mt-2 text-3xl font-semibold">{data?.suppliers ?? 0}</p>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <p className="text-sm text-slate-400">Usuarios</p>
        <p className="mt-2 text-3xl font-semibold">{data?.users ?? 0}</p>
      </div>
    </div>
  );
}
'''

files['frontend/src/pages/ProductsPage.tsx'] = '''import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export default function ProductsPage() {
  const { data = [] } = useQuery({ queryKey: ['products'], queryFn: () => api<any[]>('/products') });
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h3 className="mb-4 text-xl font-semibold">Productos</h3>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-slate-400">
              <th className="py-2">Nombre</th>
              <th className="py-2">Precio</th>
              <th className="py-2">Stock</th>
            </tr>
          </thead>
          <tbody>
            {data.map((product: any) => (
              <tr key={product.id} className="border-t border-slate-800">
                <td className="py-3">{product.name}</td>
                <td className="py-3">${Number(product.salePrice).toFixed(2)}</td>
                <td className="py-3">{product.currentStock}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
'''

files['frontend/src/pages/SalesPage.tsx'] = '''export default function SalesPage() {
  return <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">Módulo de ventas en desarrollo.</div>;
}
'''

files['frontend/src/pages/InventoryPage.tsx'] = '''export default function InventoryPage() {
  return <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">Gestión de stock y ajustes.</div>;
}
'''

files['frontend/src/pages/CashPage.tsx'] = '''export default function CashPage() {
  return <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">Cierre de caja y control financiero.</div>;
}
'''

files['frontend/src/pages/SuppliersPage.tsx'] = '''import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export default function SuppliersPage() {
  const { data = [] } = useQuery({ queryKey: ['suppliers'], queryFn: () => api<any[]>('/suppliers') });
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h3 className="mb-4 text-xl font-semibold">Proveedores</h3>
      <ul className="space-y-3">
        {data.map((supplier: any) => (
          <li key={supplier.id} className="rounded-lg border border-slate-800 p-3">{supplier.name}</li>
        ))}
      </ul>
    </div>
  );
}
'''

files['frontend/src/pages/AuditPage.tsx'] = '''import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export default function AuditPage() {
  const { data = [] } = useQuery({ queryKey: ['audit'], queryFn: () => api<any[]>('/audit') });
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h3 className="mb-4 text-xl font-semibold">Auditoría</h3>
      <ul className="space-y-3">
        {data.map((item: any) => (
          <li key={item.id} className="rounded-lg border border-slate-800 p-3">{item.action} · {item.entity}</li>
        ))}
      </ul>
    </div>
  );
}
'''

files['README.md'] = '''# Negocio Su

Aplicación web para controlar ventas, productos, stock, proveedores, caja y auditoría para un kiosco.

## Arquitectura

- Backend en Express + TypeScript + Prisma + PostgreSQL
- Frontend en React + TypeScript + Vite + Tailwind
- Autenticación con JWT y hash de contraseñas con bcrypt
- Separación en controllers, services, repositories, DTOs, middlewares y routes
'''

for rel_path, content in files.items():
    path = root / rel_path
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding='utf-8')

print('Scaffold created')
