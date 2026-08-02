import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

interface Product {
  id: string;
  name: string;
  salePrice: number;
  currentStock: number;
  active: boolean;
}

interface SaleItemDraft {
  productId: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export default function SalesPage() {
  const queryClient = useQueryClient();
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [draftItems, setDraftItems] = useState<SaleItemDraft[]>([]);

  const { data: products = [] } = useQuery({ queryKey: ['products'], queryFn: () => api<Product[]>('/products') });
  const { data: sales = [] } = useQuery({ queryKey: ['sales'], queryFn: () => api<any[]>('/sales') });

  const selectedProduct = products.find((product) => product.id === productId);

  const total = useMemo(() => draftItems.reduce((sum, item) => sum + item.subtotal, 0), [draftItems]);

  const addItem = () => {
    if (!selectedProduct) return;
    const nextQuantity = Number(quantity);
    if (!Number.isFinite(nextQuantity) || nextQuantity <= 0) return;

    setDraftItems((items) => [
      ...items,
      {
        productId: selectedProduct.id,
        quantity: nextQuantity,
        price: Number(selectedProduct.salePrice),
        subtotal: nextQuantity * Number(selectedProduct.salePrice),
      },
    ]);
    setQuantity(1);
  };

  const createSale = useMutation({
    mutationFn: (payload: { paymentMethod: string; items: SaleItemDraft[] }) => api('/sales', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setDraftItems([]);
      setProductId('');
      setPaymentMethod('CASH');
      setQuantity(1);
    },
  });

  const submitSale = () => {
    if (!draftItems.length) return;
    createSale.mutate({ paymentMethod, items: draftItems });
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/30">
        <div className="mb-5 flex items-start justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Operación</p>
            <h3 className="mt-1 text-xl font-semibold text-white">Registrar venta</h3>
          </div>
          <div className="rounded-2xl border border-emerald-700/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
            Total ${total.toFixed(2)}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            <label className="mb-2 block text-sm text-slate-400">Producto</label>
            <select value={productId} onChange={(event) => setProductId(event.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-100 outline-none">
              <option value="">Seleccionar producto</option>
              {products.filter((product) => product.active).map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} — ${Number(product.salePrice).toFixed(2)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <label className="mb-2 block text-sm text-slate-400">Cantidad</label>
              <input type="number" min="1" value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-100 outline-none" />
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
              <label className="mb-2 block text-sm text-slate-400">Método</label>
              <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-100 outline-none">
                <option value="CASH">Efectivo</option>
                <option value="TRANSFER">Transferencia</option>
              </select>
            </div>
          </div>

          <button onClick={addItem} className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-500">
            Agregar item
          </button>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="font-medium text-white">Detalle de la venta</h4>
              <span className="text-sm text-slate-400">{draftItems.length} ítems</span>
            </div>
            {draftItems.length === 0 ? (
              <p className="text-sm text-slate-500">Aún no hay productos agregados.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {draftItems.map((item, index) => {
                  const product = products.find((entry) => entry.id === item.productId);
                  return (
                    <li key={`${item.productId}-${index}`} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2">
                      <span className="text-slate-200">{product?.name ?? 'Producto'} × {item.quantity}</span>
                      <span className="text-slate-300">${item.subtotal.toFixed(2)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <button onClick={submitSale} className="w-full rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:bg-slate-700" disabled={!draftItems.length || createSale.isPending}>
            {createSale.isPending ? 'Guardando...' : 'Guardar venta'}
          </button>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/30">
        <div className="mb-4">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Historial</p>
          <h3 className="mt-1 text-xl font-semibold text-white">Ventas recientes</h3>
        </div>
        <div className="space-y-3">
          {sales.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-700 p-4 text-sm text-slate-500">No hay ventas registradas todavía.</p>
          ) : (
            sales.map((sale: any) => (
              <div key={sale.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-200">{sale.paymentMethod === 'TRANSFER' ? 'Transferencia' : 'Efectivo'}</span>
                  <span className="text-sm text-slate-300">${Number(sale.total).toFixed(2)}</span>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {sale.items?.length ?? 0} items · {new Date(sale.createdAt).toLocaleString('es-AR')}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
