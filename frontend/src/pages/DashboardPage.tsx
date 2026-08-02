import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

interface Summary { products: number; sales: number; suppliers: number; users: number; }

const cards = [
  { label: 'Productos', valueKey: 'products' as const, accent: 'from-cyan-500/20 to-slate-900' },
  { label: 'Ventas', valueKey: 'sales' as const, accent: 'from-emerald-500/20 to-slate-900' },
  { label: 'Proveedores', valueKey: 'suppliers' as const, accent: 'from-amber-500/20 to-slate-900' },
  { label: 'Usuarios', valueKey: 'users' as const, accent: 'from-fuchsia-500/20 to-slate-900' },
];

export default function DashboardPage() {
  const { data, isLoading, isError } = useQuery({ queryKey: ['summary'], queryFn: () => api<Summary>('/dashboard/summary') });

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className={`rounded-3xl border border-slate-800 bg-gradient-to-br ${card.accent} p-6 shadow-xl shadow-slate-950/20`}>
            <p className="text-sm text-slate-400">{card.label}</p>
            <p className="mt-3 text-3xl font-semibold text-white">
              {isLoading ? '...' : isError ? '—' : data?.[card.valueKey] ?? 0}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">Resumen operativo</h3>
            <p className="mt-1 text-sm text-slate-400">Tu negocio en una sola vista.</p>
          </div>
          <div className="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-sm text-cyan-300">
            En vivo
          </div>
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-400">
          El sistema ya está conectado al backend y listo para crecer con ventas, compras, caja y auditoría.
        </p>
      </div>
    </div>
  );
}