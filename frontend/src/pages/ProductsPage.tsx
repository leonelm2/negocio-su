import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export default function ProductsPage() {
  const { data = [], isLoading, isError } = useQuery({ queryKey: ['products'], queryFn: () => api<any[]>('/products') });

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-white">Productos</h3>
          <p className="mt-1 text-sm text-slate-400">Gestión visual de tu inventario.</p>
        </div>
        <span className="rounded-full border border-slate-700 bg-slate-950/70 px-3 py-1 text-sm text-slate-300">
          {data.length} registrados
        </span>
      </div>

      {isLoading ? (
        <div className="rounded-2xl border border-dashed border-slate-700 p-6 text-center text-sm text-slate-400">Cargando productos...</div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-800/40 bg-red-500/10 p-4 text-sm text-red-300">No se pudieron cargar los productos.</div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-800">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-950/70 text-left text-slate-400">
              <tr>
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">Precio</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {data.map((product: any) => (
                <tr key={product.id} className="border-t border-slate-800 bg-slate-900/40">
                  <td className="px-4 py-3 text-slate-200">{product.name}</td>
                  <td className="px-4 py-3 text-slate-300">${Number(product.salePrice).toFixed(2)}</td>
                  <td className="px-4 py-3 text-slate-300">{product.currentStock}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs ${product.active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                      {product.active ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}