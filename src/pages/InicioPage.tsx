import { useEffect, useState } from 'react';
import { ArrowRight, BarChart3, ChevronRight, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { dashboardApi } from '../api/dashboard.api';
import { useAuth } from '../context/AuthContext';
import type { ResumenCajaHoy } from '../types';
import { formatMoney } from '../utils/formatters';

export function InicioPage() {
  const { user, activeRole } = useAuth();
  const navigate = useNavigate();
  const [resumen, setResumen] = useState<ResumenCajaHoy | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await dashboardApi.resumenHoy();
      setResumen(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar resumen');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  if (activeRole !== 'ADMIN') {
    return (
      <div className="py-10 text-center space-y-3">
        <p className="text-sm text-jessmi-textGray">Estás en Modo Repartidor.</p>
        <button
          type="button"
          onClick={() => navigate('/ventas')}
          className="px-4 py-2 rounded-xl bg-jessmi-yellow font-bold text-xs text-jessmi-black"
        >
          Ir a Pedidos a Entregar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold text-jessmi-yellowDark uppercase">
            Ferretería JESSMI • {user?.nombre}
          </p>
          <h1 className="text-2xl font-black text-jessmi-black">Panel de Control</h1>
        </div>
        <button
          type="button"
          onClick={cargar}
          disabled={loading}
          className="px-3 py-2 rounded-xl border border-jessmi-border hover:bg-jessmi-surface text-xs font-semibold flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Actualizar
        </button>
      </div>

      {error && (
        <p className="text-xs font-medium text-jessmi-debe bg-jessmi-debeBg px-3 py-2 rounded-lg">
          {error}
        </p>
      )}

      <div>
        <p className="text-[11px] font-bold tracking-wider text-jessmi-textGray uppercase mb-3">
          Resumen de Cobros (Hoy) — Toca un método para ver clientes
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => navigate('/pagos/YAPE_PLIN')}
            className="text-left p-4 rounded-2xl border border-jessmi-border bg-white hover:border-jessmi-yellowDark transition"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-jessmi-yape" />
                <span className="text-xs font-medium text-jessmi-textGray">
                  Yape / Plin / Depósito
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-jessmi-textGray" />
            </div>
            <p className="text-xl font-black text-jessmi-black mt-2">
              {formatMoney(resumen?.yape_plin_hoy)}
            </p>
            <p className="text-xs text-jessmi-textGray mt-0.5">
              {resumen?.yape_plin_count ?? 0}{' '}
              {(resumen?.yape_plin_count ?? 0) === 1 ? 'pago' : 'pagos'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('/pagos/ALMACEN')}
            className="text-left p-4 rounded-2xl border border-jessmi-border bg-white hover:border-jessmi-yellowDark transition"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-jessmi-yellowDark" />
                <span className="text-xs font-medium text-jessmi-textGray">Pago en Almacén</span>
              </div>
              <ChevronRight className="w-4 h-4 text-jessmi-textGray" />
            </div>
            <p className="text-xl font-black text-jessmi-black mt-2">
              {formatMoney(resumen?.almacen_hoy)}
            </p>
            <p className="text-xs text-jessmi-textGray mt-0.5">
              {resumen?.almacen_count ?? 0}{' '}
              {(resumen?.almacen_count ?? 0) === 1 ? 'pago' : 'pagos'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('/pagos/PAGADO_LUIS')}
            className="text-left p-4 rounded-2xl border border-jessmi-border bg-white hover:border-jessmi-yellowDark transition"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-jessmi-pagado" />
                <span className="text-xs font-medium text-jessmi-textGray">Pagado a Luis</span>
              </div>
              <ChevronRight className="w-4 h-4 text-jessmi-textGray" />
            </div>
            <p className="text-xl font-black text-jessmi-black mt-2">
              {formatMoney(resumen?.pagado_luis_hoy)}
            </p>
            <p className="text-xs text-jessmi-textGray mt-0.5">
              {resumen?.pagado_luis_count ?? 0}{' '}
              {(resumen?.pagado_luis_count ?? 0) === 1 ? 'pago' : 'pagos'}
            </p>
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-2xl border border-jessmi-border bg-jessmi-surface">
        <div>
          <p className="text-xs text-jessmi-textGray">Total de Dinero en la Calle (Fiados)</p>
          <p className="text-2xl font-black text-jessmi-debe mt-0.5">
            {formatMoney(resumen?.total_deuda_calle)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/reportes')}
          className="h-11 px-5 rounded-xl bg-jessmi-yellow hover:bg-jessmi-yellowDark text-jessmi-black font-bold text-sm flex items-center justify-center gap-2 transition"
        >
          <BarChart3 className="w-4 h-4" />
          Ver Reportes completos
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
