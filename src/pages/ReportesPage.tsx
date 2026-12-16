import { useEffect, useState } from 'react';
import { Calendar, FileText, RefreshCw } from 'lucide-react';
import { dashboardApi } from '../api/dashboard.api';
import type { ReporteVentas } from '../types';
import { formatMoney, todayIsoLima } from '../utils/formatters';
import { generarPdfReporteVentas } from '../utils/pdf/pdfReportes';

function shiftDaysIso(days: number): string {
  const d = new Date(`${todayIsoLima()}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function firstDayOfMonthIso(): string {
  return `${todayIsoLima().slice(0, 7)}-01`;
}

export function ReportesPage() {
  const [preset, setPreset] = useState<'HOY' | 'SEMANA' | 'QUINCENA' | 'MES' | 'RANGO'>('HOY');
  const [desde, setDesde] = useState(todayIsoLima());
  const [hasta, setHasta] = useState(todayIsoLima());
  const [reporte, setReporte] = useState<ReporteVentas | null>(null);
  const [loading, setLoading] = useState(true);

  const cargar = async (d = desde, h = hasta) => {
    setLoading(true);
    try {
      setReporte(await dashboardApi.reportes(d, h));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar(todayIsoLima(), todayIsoLima());
  }, []);

  const elegirPreset = (p: 'HOY' | 'SEMANA' | 'QUINCENA' | 'MES') => {
    const hoy = todayIsoLima();
    const d =
      p === 'HOY'
        ? hoy
        : p === 'SEMANA'
          ? shiftDaysIso(-6)
          : p === 'QUINCENA'
            ? shiftDaysIso(-13)
            : firstDayOfMonthIso();
    setPreset(p);
    setDesde(d);
    setHasta(hoy);
    cargar(d, hoy);
  };

  const tituloPeriodo = desde === hasta ? `Fecha: ${desde}` : `Del ${desde} al ${hasta}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-jessmi-black">Reportes</h1>
          <p className="text-xs text-jessmi-textGray">{tituloPeriodo}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => cargar()}
            className="px-3 py-2 rounded-xl border border-jessmi-border hover:bg-jessmi-surface text-xs font-semibold flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
          <button
            type="button"
            disabled={!reporte}
            onClick={() => reporte && generarPdfReporteVentas(tituloPeriodo, reporte)}
            className="px-4 py-2 rounded-xl bg-jessmi-yellow hover:bg-jessmi-yellowDark text-jessmi-black font-bold text-xs flex items-center gap-1.5 disabled:opacity-50"
          >
            <FileText className="w-4 h-4" />
            Exportar PDF
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 items-center justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['HOY', 'Hoy'],
              ['SEMANA', '7 días'],
              ['QUINCENA', '2 semanas'],
              ['MES', 'Este mes'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => elegirPreset(k)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                preset === k
                  ? 'bg-jessmi-yellowLight border-jessmi-yellowDark text-jessmi-black'
                  : 'bg-jessmi-surface border-jessmi-border text-jessmi-textGray'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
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
            Consultar
          </button>
        </div>
      </div>

      {/* Resumen general */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl border border-jessmi-border bg-white">
          <p className="text-xs text-jessmi-textGray">Total Vendido</p>
          <p className="text-xl font-black text-jessmi-black">
            {formatMoney(reporte?.resumen.total_vendido)}
          </p>
        </div>
        <div className="p-4 rounded-xl border border-jessmi-border bg-white">
          <p className="text-xs text-jessmi-textGray">Cobrado</p>
          <p className="text-xl font-black text-jessmi-pagado">
            {formatMoney(reporte?.resumen.total_cobrado)}
          </p>
        </div>
        <div className="p-4 rounded-xl border border-jessmi-border bg-white">
          <p className="text-xs text-jessmi-textGray">Fiado</p>
          <p className="text-xl font-black text-jessmi-debe">
            {formatMoney(reporte?.resumen.total_por_cobrar)}
          </p>
        </div>
      </div>

      {/* Cobros por medio de pago (3 métodos) */}
      {reporte?.por_metodo && (
        <div>
          <p className="text-[11px] font-bold uppercase text-jessmi-textGray tracking-wider mb-2">
            Cobros por Medio de Pago
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl border border-jessmi-border bg-jessmi-surface">
              <p className="text-xs text-jessmi-textGray">Yape / Plin / Depósito</p>
              <p className="text-lg font-black text-jessmi-black">
                {formatMoney(reporte.por_metodo.yape_plin_total)}
              </p>
              <p className="text-[11px] text-jessmi-textGray">
                {reporte.por_metodo.yape_plin_count} pagos
              </p>
            </div>
            <div className="p-3.5 rounded-xl border border-jessmi-border bg-jessmi-surface">
              <p className="text-xs text-jessmi-textGray">Pago en Almacén</p>
              <p className="text-lg font-black text-jessmi-black">
                {formatMoney(reporte.por_metodo.almacen_total)}
              </p>
              <p className="text-[11px] text-jessmi-textGray">
                {reporte.por_metodo.almacen_count} pagos
              </p>
            </div>
            <div className="p-3.5 rounded-xl border border-jessmi-border bg-jessmi-surface">
              <p className="text-xs text-jessmi-textGray">Pagado a Luis</p>
              <p className="text-lg font-black text-jessmi-black">
                {formatMoney(reporte.por_metodo.pagado_luis_total)}
              </p>
              <p className="text-[11px] text-jessmi-textGray">
                {reporte.por_metodo.pagado_luis_count} pagos
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Resumen por día */}
      {reporte && reporte.por_dia.length > 0 && (
        <div className="border border-jessmi-border rounded-xl overflow-x-auto">
          <div className="px-4 py-2.5 bg-jessmi-surface border-b border-jessmi-border text-xs font-bold uppercase text-jessmi-textGray">
            Resumen por Día ({reporte.por_dia.length})
          </div>
          <table className="w-full text-xs">
            <thead className="border-b border-jessmi-border text-jessmi-textGray uppercase">
              <tr>
                <th className="py-2 px-4 text-left">Fecha</th>
                <th className="py-2 px-4 text-center">Ped.</th>
                <th className="py-2 px-4 text-right">Vendido</th>
                <th className="py-2 px-4 text-right">Yape/Plin/Dep.</th>
                <th className="py-2 px-4 text-right">Almacén</th>
                <th className="py-2 px-4 text-right">Luis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-jessmi-border">
              {reporte.por_dia.map((d) => (
                <tr key={d.fecha}>
                  <td className="py-2.5 px-4 font-bold">{d.fecha}</td>
                  <td className="py-2.5 px-4 text-center">{d.cantidad_pedidos}</td>
                  <td className="py-2.5 px-4 text-right font-bold">{formatMoney(d.total_vendido)}</td>
                  <td className="py-2.5 px-4 text-right">{formatMoney(d.yape_plin)}</td>
                  <td className="py-2.5 px-4 text-right">{formatMoney(d.almacen)}</td>
                  <td className="py-2.5 px-4 text-right">{formatMoney(d.pagado_luis)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detalle de ventas */}
      <div className="border border-jessmi-border rounded-xl overflow-x-auto">
        <div className="px-4 py-2.5 bg-jessmi-surface border-b border-jessmi-border text-xs font-bold uppercase text-jessmi-textGray">
          Detalle de Ventas ({reporte?.pedidos.length || 0})
        </div>
        <table className="w-full text-xs">
          <thead className="border-b border-jessmi-border text-jessmi-textGray uppercase">
            <tr>
              <th className="py-2 px-4 text-left">Código</th>
              <th className="py-2 px-4 text-left">Cliente</th>
              <th className="py-2 px-4 text-left">Fecha</th>
              <th className="py-2 px-4 text-right">Total</th>
              <th className="py-2 px-4 text-right">Debe</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-jessmi-border">
            {!reporte?.pedidos.length ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-jessmi-textGray">
                  {loading ? 'Cargando reporte...' : 'No hay ventas entregadas en este periodo.'}
                </td>
              </tr>
            ) : (
              reporte.pedidos.map((p) => (
                <tr key={p.id}>
                  <td className="py-2.5 px-4 font-bold">{p.codigo}</td>
                  <td className="py-2.5 px-4">{p.cliente_nombre}</td>
                  <td className="py-2.5 px-4 text-jessmi-textGray">{p.fecha_formateada}</td>
                  <td className="py-2.5 px-4 text-right font-bold">{formatMoney(p.total_pedido)}</td>
                  <td className="py-2.5 px-4 text-right font-bold text-jessmi-debe">
                    {Number(p.saldo_pendiente) > 0 ? formatMoney(p.saldo_pendiente) : '-'}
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
