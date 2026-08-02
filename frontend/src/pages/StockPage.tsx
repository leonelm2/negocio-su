import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

interface Product {
  id: string;
  name: string;
  currentStock: number;
  active: boolean;
}

export default function StockPage() {
  const queryClient = useQueryClient();
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState('Ajuste manual');

  const { data: products = [] } = useQuery({ queryKey: ['products'], queryFn: () => api<Product[]>('/products') });

  const adjustStock = useMutation({
    mutationFn: (payload: { productId: string; quantity: number; reason: string }) => api('/stock/adjust', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setProductId('');
      setQuantity(1);
      setReason('Ajuste manual');
    },
  });

  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/30">
      <div className="mb-5">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Inventario</p>
        <h3 className="mt-1 text-xl font-semibold text-white">Ajuste de stock</h3>
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
          <label className="mb-2 block text-sm text-slate-400">Producto</label>
          <select value={productId} onChange={(event) => setProductId(event.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-100 outline-none">
            <option value="">Seleccionar producto</option>
            {products.filter((product) => product.active).map((product) => (
              <option key={product.id} value={product.id}>{product.name} · Stock: {product.currentStock}</option>
            ))}
          </select>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
          <label className="mb-2 block text-sm text-slate-400">Cantidad a sumar</label>
          <input type="number" min="1" value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-100 outline-none" />
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
          <label className="mb-2 block text-sm text-slate-400">Motivo</label>
          <input value={reason} onChange={(event) => setReason(event.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-100 outline-none" />
        </div>

        <button onClick={() => adjustStock.mutate({ productId, quantity, reason })} className="w-full rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-amber-500 disabled:cursor-not-allowed disabled:bg-slate-700" disabled={!productId || adjustStock.isPending}>
          {adjustStock.isPending ? 'Guardando...' : 'Aplicar ajuste'}
        </button>
      </div>
    </div>
  );
}
