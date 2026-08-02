import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export default function CashPage() {
  const queryClient = useQueryClient();
  const [openingAmount, setOpeningAmount] = useState('0');
  const [countedAmount, setCountedAmount] = useState('0');

  const { data, refetch } = useQuery({
    queryKey: ['cash-status'],
    queryFn: () => api<{ opened: boolean; register: any | null }>('/cash/status'),
  });

  useEffect(() => {
    void refetch();
  }, [refetch]);

  const openCash = useMutation({
    mutationFn: (payload: { openingAmount: number }) => api('/cash/open', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cash-status'] });
      setOpeningAmount('0');
    },
  });

  const closeCash = useMutation({
    mutationFn: (payload: { countedAmount: number }) => api('/cash/close', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cash-status'] });
      setCountedAmount('0');
    },
  });

  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl shadow-slate-950/20">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-400">Caja</p>
          <h3 className="mt-1 text-xl font-semibold text-white">Apertura y cierre</h3>
        </div>
        <div className={`rounded-full px-3 py-1 text-sm ${data?.opened ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-300'}`}>
          {data?.opened ? 'Caja abierta' : 'Caja cerrada'}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
          <h4 className="font-medium text-white">Abrir caja</h4>
          <label className="mt-3 mb-2 block text-sm text-slate-400">Monto inicial</label>
          <input type="number" min="0" value={openingAmount} onChange={(event) => setOpeningAmount(event.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-100 outline-none" />
          <button onClick={() => openCash.mutate({ openingAmount: Number(openingAmount) })} className="mt-4 w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-500">
            Abrir caja
          </button>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
          <h4 className="font-medium text-white">Cerrar caja</h4>
          <label className="mt-3 mb-2 block text-sm text-slate-400">Monto contado</label>
          <input type="number" min="0" value={countedAmount} onChange={(event) => setCountedAmount(event.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-slate-100 outline-none" />
          <button onClick={() => closeCash.mutate({ countedAmount: Number(countedAmount) })} className="mt-4 w-full rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-amber-500" disabled={!data?.opened}>
            Cerrar caja
          </button>
        </div>
      </div>

      {data?.register ? (
        <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-400">
          <p><span className="text-slate-200">Monto inicial:</span> ${Number(data.register.openingAmount ?? 0).toFixed(2)}</p>
          <p className="mt-1"><span className="text-slate-200">Estado:</span> {data.register.status}</p>
        </div>
      ) : null}
    </div>
  );
}
