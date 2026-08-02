import { useState, type FormEvent } from 'react';
import { useAuth } from '../features/auth/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const [username, setUsername] = useState('pachi');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login(username, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.14),_transparent_40%),linear-gradient(135deg,_#020617_0%,_#0f172a_100%)] p-4">
      <div className="w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/90 shadow-2xl shadow-cyan-950/20 lg:grid lg:grid-cols-[1.1fr_0.9fr]">
        <div className="bg-gradient-to-br from-cyan-600/20 via-slate-900 to-slate-950 p-8 lg:p-10">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Negocio Su</p>
          <h1 className="mt-3 text-3xl font-semibold text-white">Control total para tu kiosco</h1>
          <p className="mt-4 text-sm leading-6 text-slate-300">
            Gestión de inventario, ventas, compras, stock y operaciones en un solo lugar.
          </p>
          <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-400">
            <p className="font-medium text-slate-200">Acceso demo</p>
            <p className="mt-2">Usuario: pachi</p>
            <p>Contraseña: 123456</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 lg:p-10">
          <h2 className="text-2xl font-semibold text-white">Iniciar sesión</h2>
          <p className="mt-2 text-sm text-slate-400">Ingresa tus credenciales para entrar al panel.</p>

          <label className="mt-6 mb-2 block text-sm text-slate-300">Usuario</label>
          <input value={username} onChange={(e) => setUsername(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none ring-0" />

          <label className="mt-4 mb-2 block text-sm text-slate-300">Contraseña</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none ring-0" />

          {error ? <p className="mt-4 text-sm text-red-400">{error}</p> : null}

          <button className="mt-6 w-full rounded-xl bg-emerald-600 px-4 py-2.5 font-medium text-white transition hover:bg-emerald-500">
            Ingresar
          </button>
        </form>
      </div>
    </div>
  );
}