import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, ReceiptText, Boxes, Wallet, LogOut } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';

const navigation = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/products', label: 'Productos', icon: Package },
  { to: '/sales', label: 'Ventas', icon: ShoppingCart },
  { to: '/purchases', label: 'Compras', icon: ReceiptText },
  { to: '/stock', label: 'Stock', icon: Boxes },
  { to: '/cash', label: 'Caja', icon: Wallet },
];

export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.14),_transparent_35%),#020617] text-slate-100">
      <div className="flex min-h-screen flex-col lg:flex-row">
        <aside className="w-full border-b border-slate-800 bg-slate-900/80 p-4 backdrop-blur lg:w-72 lg:border-b-0 lg:border-r">
          <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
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
          <button onClick={logout} className="mt-8 flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800">
            <LogOut size={16} /> Cerrar sesión
          </button>
        </aside>
        <main className="flex-1 p-4 lg:p-8">
          <header className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-lg shadow-slate-950/20">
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