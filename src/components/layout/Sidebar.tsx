import {
  BarChart3,
  Boxes,
  FileText,
  Home,
  LogOut,
  Package,
  RefreshCw,
  ShoppingBag,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface Props {
  openMobile: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ openMobile, onCloseMobile }: Props) {
  const { user, activeRole, switchMode, logout } = useAuth();
  const isAdminView = activeRole === 'ADMIN';

  const navItems = isAdminView
    ? [
        { to: '/', label: 'Inicio', icon: Home },
        { to: '/ventas', label: 'Ventas', icon: ShoppingBag },
        { to: '/proformas', label: 'Proformas', icon: FileText },
        { to: '/deudores', label: 'Deudores', icon: Users },
        { to: '/reportes', label: 'Reportes', icon: BarChart3 },
        { to: '/clientes', label: 'Clientes', icon: UserCheck },
        { to: '/inventario', label: 'Inventario', icon: Boxes },
        { to: '/empleados', label: 'Empleados', icon: Users },
      ]
    : [{ to: '/ventas', label: 'Pedidos a Entregar', icon: Package }];

  const content = (
    <div className="h-full flex flex-col bg-white border-r border-jessmi-border w-64">
      <div className="p-4 border-b border-jessmi-border flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img src="/logo.png" alt="JESSMI" className="w-9 h-9 object-contain" />
          <div>
            <p className="text-sm font-black text-jessmi-black leading-tight">Ferretería JESSMI</p>
            <p className="text-[11px] text-jessmi-textGray truncate max-w-[140px]">
              {user?.nombre} • {isAdminView ? 'Admin' : 'Repartidor'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1 rounded-lg hover:bg-jessmi-surface text-jessmi-textGray"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition ${
                  isActive
                    ? 'bg-jessmi-yellowLight text-jessmi-black font-bold border border-jessmi-yellow/60'
                    : 'text-jessmi-darkGray hover:bg-jessmi-surface font-medium'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-jessmi-border space-y-2">
        {user?.rol === 'ADMIN' && (
          <button
            type="button"
            onClick={() => {
              switchMode();
              onCloseMobile();
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-jessmi-border bg-jessmi-surface hover:bg-jessmi-yellowLight text-xs font-bold text-jessmi-black transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {isAdminView ? 'Cambiar a Repartidor' : 'Volver a Admin'}
          </button>
        )}

        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-jessmi-debeBg hover:bg-red-100 text-xs font-bold text-jessmi-debe transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          Cerrar sesión
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">{content}</aside>

      {openMobile && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={onCloseMobile} />
          <div className="relative z-50 h-full">{content}</div>
        </div>
      )}
    </>
  );
}
