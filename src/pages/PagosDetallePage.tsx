import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, RefreshCw } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { dashboardApi } from '../api/dashboard.api';
import type { PagosDetalleResponse } from '../types';
import { formatMetodoPago, formatMoney, todayIsoLima } from '../utils/formatters';

function ayerIsoLima(): string {
  const hoy = new Date(`${todayIsoLima()}T12:00:00Z`);
  hoy.setUTCDate(hoy.getUTCDate() - 1);
  return hoy.toISOString().slice(0, 10);
}

export function PagosDetallePage() {
  const { metodo = 'YAPE_PLIN' } = useParams();
  const navigate = useNavigate();

  const [preset, setPreset] = useState<'HOY' | 'AYER' | 'RANGO'>('HOY');
  const [desde, setDesde] = useState(todayIsoLima());
  const [hasta, setHasta] = useState(todayIsoLima());
  const [data, setData] = useState<PagosDetalleResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = async (d: string, h: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await dashboardApi.pagosDetalle(metodo, d, h);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al consultar pagos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const hoy = todayIsoLima();
    setPreset('HOY');
    setDesde(hoy);
    setHasta(hoy);
    cargar(hoy, hoy);
  }, [metodo]);

  const elegirPreset = (p: 'HOY' | 'AYER') => {
    const fecha = p === 'HOY' ? todayIsoLima() : ayerIsoLima();
    setPreset(p);
    setDesde(fecha);
    setHasta(fecha);
    cargar(fecha, fecha);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="p-2 rounded-xl border border-jessmi-border hover:bg-jessmi-surface"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-black text-jessmi-black">{formatMetodoPago(metodo)}</h1>
            <p className="text-xs text-jessmi-textGray">
              Detalle de clientes que pagaron por este medio
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => cargar(desde, hasta)}
          className="px-3 py-2 rounded-xl border border-jessmi-border hover:bg-jessmi-surface text-xs font-semibold flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Actualizar
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => elegirPreset('HOY')}
          className={`px-4 py-2 rounded-xl text-xs font-bold border ${
            preset === 'HOY'
              ? 'bg-jessmi-yellowLight border-jessmi-yellowDark text-jessmi-black'
              : 'bg-jessmi-surface border-jessmi-border text-jessmi-textGray'
          }`}
        >
          Hoy
        </button>
        <button
          type="button"
          onClick={() => elegirPreset('AYER')}
          className={`px-4 py-2 rounded-xl text-xs font-bold border ${
            preset === 'AYER'
              ? 'bg-jessmi-yellowLight border-jessmi-yellowDark text-jessmi-black'
              : 'bg-jessmi-surface border-jessmi-border text-jessmi-textGray'
          }`}
        >
          Ayer
        </button>

        <div className="flex items-center gap-2 ml-auto flex-wrap">
          <Calendar className="w-4 h-4 text-jessmi-textGray" />
          <input
            type="date"
            value={desde}
            max={todayIsoLima()}
            onChange={(e) => {
              const val = e.target.value;
              setPreset('RANGO');
              setDesde(val);
              if (val && hasta && val > hasta) {
                setHasta(val);
              }
            }}
            className="border border-jessmi-border rounded-lg px-2.5 py-1.5 text-xs"
          />
          <span className="text-xs text-jessmi-textGray">a</span>
          <input
            type="date"
            value={hasta}
            min={desde}
            max={todayIsoLima()}
            onChange={(e) => {
              setPreset('RANGO');
              setHasta(e.target.value);
            }}
            className="border border-jessmi-border rounded-lg px-2.5 py-1.5 text-xs"
          />
          <button
            type="button"
            disabled={!desde || !hasta || desde > hasta}
            onClick={() => {
              setPreset('RANGO');
              cargar(desde, hasta);
            }}
            className="px-3 py-1.5 rounded-lg bg-jessmi-yellow font-bold text-xs text-jessmi-black disabled:opacity-50"
          >
            Filtrar
          </button>
        </div>
      </div>

      {error && (
        <p className="text-xs font-medium text-jessmi-debe bg-jessmi-debeBg px-3 py-2 rounded-lg">
          {error}
        </p>
      )}

      <div className="flex items-center justify-between p-4 rounded-xl border border-jessmi-border bg-jessmi-surface">
        <div>
          <p className="text-xs text-jessmi-textGray">Total cobrado en el periodo</p>
          <p className="text-xl font-black text-jessmi-pagado">{formatMoney(data?.total)}</p>
        </div>
        <span className="px-3 py-1 rounded-lg bg-jessmi-yellowLight text-xs font-bold text-jessmi-black">
          {data?.cantidad ?? 0} {(data?.cantidad ?? 0) === 1 ? 'pago' : 'pagos'}
        </span>
      </div>

      <div className="border border-jessmi-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-jessmi-surface border-b border-jessmi-border text-xs text-jessmi-textGray uppercase">
            <tr>
              <th className="py-2.5 px-4 text-left">Cliente</th>
              <th className="py-2.5 px-4 text-left">Pedido</th>
              <th className="py-2.5 px-4 text-left">Fecha / Cobró</th>
              <th className="py-2.5 px-4 text-right">Monto</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-jessmi-border">
            {!data?.pagos.length ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-xs text-jessmi-textGray">
                  {loading ? 'Cargando...' : 'No hubo pagos con este método en esa fecha.'}
                </td>
              </tr>
            ) : (
              data.pagos.map((p) => (
                <tr key={p.id} className="hover:bg-jessmi-surface/60">
                  <td className="py-3 px-4 font-semibold text-jessmi-black">{p.cliente_nombre}</td>
                  <td className="py-3 px-4 text-xs font-bold text-jessmi-yellowDark">
                    {p.pedido_codigo}
                    {p.referencia ? ` • ${p.referencia}` : ''}
                  </td>
                  <td className="py-3 px-4 text-xs text-jessmi-textGray">
                    {p.fecha_formateada} • {p.cobrado_por}
                  </td>
                  <td className="py-3 px-4 text-right font-black text-jessmi-pagado whitespace-nowrap">
                    + {formatMoney(p.monto)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
