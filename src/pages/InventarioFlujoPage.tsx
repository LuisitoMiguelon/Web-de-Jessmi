import { useEffect, useState } from 'react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cementosApi } from '../api/cementos.api';
import type { CementosResponse } from '../types';
import { formatQty, todayIsoLima } from '../utils/formatters';

export function InventarioFlujoPage() {
  const navigate = useNavigate();
  const [fecha, setFecha] = useState(todayIsoLima());
  const [data, setData] = useState<CementosResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const cargar = async (f = fecha) => {
    setLoading(true);
    try {
      setData(await cementosApi.obtener(f || undefined));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar(fecha);
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/inventario')}
            className="p-2 rounded-xl border border-jessmi-border hover:bg-jessmi-surface"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-black text-jessmi-black">Flujo de Inventario</h1>
            <p className="text-xs text-jessmi-textGray">Entradas y salidas por fecha</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={fecha}
            max={todayIsoLima()}
            onChange={(e) => {
              setFecha(e.target.value);
              cargar(e.target.value);
            }}
            className="border border-jessmi-border rounded-xl px-3 py-1.5 text-xs"
          />
          <button
            type="button"
            onClick={() => cargar(fecha)}
            className="px-3 py-2 rounded-xl border border-jessmi-border hover:bg-jessmi-surface text-xs font-semibold flex items-center gap-1"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {data?.resumen_dia && data.resumen_dia.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {data.resumen_dia.map((r) => (
            <div
              key={r.cemento_nombre}
              className="p-3.5 rounded-xl border border-jessmi-border bg-jessmi-surface"
            >
              <p className="text-xs font-bold text-jessmi-black truncate">{r.cemento_nombre}</p>
              <div className="mt-2 flex justify-between text-xs">
                <span className="text-jessmi-pagado font-bold">
                  + {formatQty(r.total_entradas)} ent.
                </span>
                <span className="text-jessmi-debe font-bold">
                  - {formatQty(r.total_salidas)} sal.
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="border border-jessmi-border rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-jessmi-surface border-b border-jessmi-border text-xs text-jessmi-textGray uppercase">
            <tr>
              <th className="py-2.5 px-4 text-left">Producto</th>
              <th className="py-2.5 px-4 text-left">Tipo</th>
              <th className="py-2.5 px-4 text-left">Motivo / Usuario</th>
              <th className="py-2.5 px-4 text-right">Cantidad</th>
              <th className="py-2.5 px-4 text-right">Stock Res.</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-jessmi-border">
            {!data?.movimientos.length ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-xs text-jessmi-textGray">
                  {loading ? 'Cargando movimientos...' : 'No hay movimientos en esa fecha.'}
                </td>
              </tr>
            ) : (
              data.movimientos.map((m) => (
                <tr key={m.id}>
                  <td className="py-3 px-4 font-bold text-jessmi-black">{m.cemento_nombre}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        m.tipo === 'ENTRADA'
                          ? 'bg-jessmi-pagadoBg text-jessmi-pagado'
                          : 'bg-jessmi-debeBg text-jessmi-debe'
                      }`}
                    >
                      {m.tipo}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-jessmi-textGray">
                    <p className="text-jessmi-darkGray font-medium">{m.observacion || '-'}</p>
                    <p>
                      {m.fecha_formateada} • {m.usuario_nombre}
                    </p>
                  </td>
                  <td
                    className={`py-3 px-4 text-right font-black ${
                      m.tipo === 'ENTRADA' ? 'text-jessmi-pagado' : 'text-jessmi-debe'
                    }`}
                  >
                    {m.tipo === 'ENTRADA' ? '+' : '-'} {formatQty(m.cantidad)}
                  </td>
                  <td className="py-3 px-4 text-right font-bold">{formatQty(m.stock_resultante)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
