import { PrismaClient } from '@prisma/client';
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