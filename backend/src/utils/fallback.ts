export const isDatabaseConfigured = () => Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim());

export const shouldUseFallback = (error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  return !isDatabaseConfigured() || /Environment variable not found|PrismaClientInitializationError|ECONNREFUSED|connect/i.test(message);
};

export const fallbackUser = {
  id: 'demo-user',
  username: 'pachi',
  fullName: 'Pachi',
  role: 'ADMIN',
  active: true,
};

export const fallbackProducts = [
  { id: 'prod-1', name: 'Coca Cola 1.5L', salePrice: 2500, purchaseCost: 1800, currentStock: 20, minimumStock: 5, active: true },
  { id: 'prod-2', name: 'Mogul', salePrice: 800, purchaseCost: 500, currentStock: 10, minimumStock: 3, active: true },
];

export const fallbackSuppliers = [
  { id: 'sup-1', name: 'Distribuidora Norte', phone: '1234-5678', address: 'Av. Siempre Viva', active: true },
  { id: 'sup-2', name: 'Mayorista Local', phone: '8765-4321', address: 'Calle Falsa 123', active: true },
];

export const fallbackDashboardSummary = {
  products: fallbackProducts.length,
  sales: 18,
  suppliers: fallbackSuppliers.length,
  users: 2,
};

export const fallbackSales = [
  {
    id: 'sale-1',
    paymentMethod: 'CASH',
    total: 5000,
    createdAt: new Date().toISOString(),
    items: [{ id: 'sale-item-1', productId: 'prod-1', quantity: 2, price: 2500, subtotal: 5000 }],
  },
];

export const fallbackPurchases = [
  {
    id: 'purchase-1',
    total: 3600,
    createdAt: new Date().toISOString(),
    supplier: { id: 'sup-1', name: 'Distribuidora Norte' },
    items: [{ id: 'purchase-item-1', productId: 'prod-1', quantity: 2, cost: 1800, subtotal: 3600 }],
  },
];

export const createFallbackSale = ({ paymentMethod, total, items }: { paymentMethod: string; total: number; items: Array<{ productId: string; quantity: number; price: number; subtotal: number }> }) => ({
  id: `sale-${Date.now()}`,
  paymentMethod,
  total,
  createdAt: new Date().toISOString(),
  items: items.map((item, index) => ({ id: `sale-item-${Date.now()}-${index}`, ...item })),
});

export const fallbackAuditLogs = [
  { id: 'audit-1', action: 'LOGIN', entity: 'Auth', details: 'Inicio de sesión', createdAt: new Date().toISOString() },
  { id: 'audit-2', action: 'CREATE', entity: 'Product', details: 'Producto cargado', createdAt: new Date().toISOString() },
];
