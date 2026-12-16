import { useState } from 'react';
import { LogOut, Menu, QrCode, RefreshCw } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Sidebar } from './Sidebar';
import { YapeQrModal } from '../common/YapeQrModal';

export function AppLayout() {
  const { user, activeRole, switchMode, logout } = useAuth();
  const isAdminView = activeRole === 'ADMIN';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [yapeOpen, setYapeOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white flex">
      {isAdminView && (
        <Sidebar openMobile={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 border-b border-jessmi-border bg-white px-4 lg:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            {isAdminView && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-jessmi-border hover:bg-jessmi-surface"
              >
                <Menu className="w-5 h-5 text-jessmi-black" />
              </button>
            )}
            <span className="text-xs font-bold tracking-wider text-jessmi-textGray uppercase">
              Ferretería JESSMI • {isAdminView ? 'Admin' : `Repartidor (${user?.nombre || ''})`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!isAdminView && user?.rol === 'ADMIN' && (
              <button
                type="button"
                onClick={switchMode}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-jessmi-border bg-jessmi-surface hover:bg-jessmi-yellowLight text-xs font-bold text-jessmi-black"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Admin
              </button>
            )}

            <button
              type="button"
              onClick={() => setYapeOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-jessmi-yape text-white text-xs font-bold hover:opacity-90 transition"
            >
              <QrCode className="w-3.5 h-3.5" />
              YAPE QR
            </button>

            {!isAdminView && (
              <button
                type="button"
                onClick={logout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-jessmi-debeBg hover:bg-red-100 text-xs font-bold text-jessmi-debe"
              >
                <LogOut className="w-3.5 h-3.5" />
                Salir
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <YapeQrModal open={yapeOpen} onClose={() => setYapeOpen(false)} />
    </div>
  );
}
