import { ShieldCheck, Truck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function SelectorModoPage() {
  const { user, setActiveRole, logout } = useAuth();
  const navigate = useNavigate();

  const elegir = (rol: 'ADMIN' | 'VENDEDOR') => {
    setActiveRole(rol);
    navigate(rol === 'ADMIN' ? '/' : '/ventas', { replace: true });
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-5">
      <div className="w-full max-w-md border border-jessmi-border rounded-2xl p-6 space-y-5">
        <div className="text-center">
          <img src="/logo.png" alt="JESSMI" className="w-32 mx-auto mb-3" />
          <h1 className="text-lg font-black text-jessmi-black">Hola, {user?.nombre}</h1>
          <p className="text-xs text-jessmi-textGray mt-1">¿Cómo deseas ingresar hoy?</p>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => elegir('ADMIN')}
            className="w-full p-4 rounded-xl border border-jessmi-yellowDark bg-jessmi-yellowLight hover:bg-jessmi-yellow/30 flex items-center gap-3 text-left transition"
          >
            <div className="w-10 h-10 rounded-lg bg-jessmi-yellow flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-jessmi-black" />
            </div>
            <div>
              <p className="text-sm font-bold text-jessmi-black">Panel Administrador</p>
              <p className="text-xs text-jessmi-darkGray">
                Ventas, proformas, deudores, clientes, inventario y reportes
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => elegir('VENDEDOR')}
            className="w-full p-4 rounded-xl border border-jessmi-border bg-jessmi-surface hover:bg-gray-100 flex items-center gap-3 text-left transition"
          >
            <div className="w-10 h-10 rounded-lg bg-white border border-jessmi-border flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5 text-jessmi-black" />
            </div>
            <div>
              <p className="text-sm font-bold text-jessmi-black">Modo Repartidor</p>
              <p className="text-xs text-jessmi-textGray">
                Ver pedidos pendientes, tomar foto y confirmar entregas
              </p>
            </div>
          </button>
        </div>

        <button
          type="button"
          onClick={logout}
          className="w-full py-2 text-xs font-semibold text-jessmi-textGray hover:text-jessmi-debe"
        >
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}
