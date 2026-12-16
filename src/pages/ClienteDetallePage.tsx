import { useEffect, useState } from 'react';
import { ArrowLeft, FileText, RefreshCw, X } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { clientesApi } from '../api/clientes.api';
import { deudoresApi } from '../api/deudores.api';
import { GuiaModalData, GuiaPedidoModal } from '../components/common/GuiaPedidoModal';
import { SelectorMetodoPago } from '../components/common/SelectorMetodoPago';
import type { ClienteEstadoCuenta, ClientePedidoDetalle, MetodoPago } from '../types';
import { formatMetodoPago, formatMetodosList, formatMoney } from '../utils/formatters';
import { generarPdfEstadoCuenta } from '../utils/pdf/pdfReportes';

export function ClienteDetallePage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();

  const [estado, setEstado] = useState<ClienteEstadoCuenta | null>(null);
  const [tab, setTab] = useState<'CON_DEUDA' | 'TODOS' | 'ABONOS'>('CON_DEUDA');
  const [loading, setLoading] = useState(true);

  const [guiaData, setGuiaData] = useState<GuiaModalData | null>(null);
  const [pedidoAbonar, setPedidoAbonar] = useState<ClientePedidoDetalle | null>(null);
  const [monto, setMonto] = useState('');
  const [metodo, setMetodo] = useState<MetodoPago>('YAPE_PLIN');
  const [saving, setSaving] = useState(false);
  const [errAbono, setErrAbono] = useState<string | null>(null);

  const cargar = async () => {
    setLoading(true);
    try {
      setEstado(await clientesApi.estadoCuenta(id));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) cargar();
  }, [id]);

  const pedidosConDeuda =
    estado?.pedidos.filter(
      (p) => Number(p.saldo_pendiente) > 0 && p.estado_entrega === 'ENTREGADO'
    ) || [];
  const listaPedidos = tab === 'CON_DEUDA' ? pedidosConDeuda : estado?.pedidos || [];

  const maxDeudaPed = Number(pedidoAbonar?.saldo_pendiente || 0);
  const montoNum = Number(monto || 0);
  const esSobrepago = montoNum > maxDeudaPed;

  const confirmarAbonoPedido = async () => {
    if (!pedidoAbonar || montoNum <= 0 || esSobrepago) return;
    setSaving(true);
    setErrAbono(null);
    try {
      await deudoresApi.abonar(id, {
        monto: montoNum,
        metodo_pago: metodo,
        pedido_id: pedidoAbonar.id,
      });
      setPedidoAbonar(null);
      await cargar();
    } catch (err) {
      setErrAbono(err instanceof Error ? err.message : 'Error al abonar');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/clientes')}
            className="p-2 rounded-xl border border-jessmi-border hover:bg-jessmi-surface"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-black text-jessmi-black">
              {estado?.cliente.nombre || 'Cargando...'}
            </h1>
            {estado?.cliente.telefono && (
              <p className="text-xs text-jessmi-textGray">Telf: {estado.cliente.telefono}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={cargar}
            className="px-3 py-2 rounded-xl border border-jessmi-border hover:bg-jessmi-surface text-xs font-semibold flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
          {estado && (
            <button
              type="button"
              onClick={() => generarPdfEstadoCuenta(estado)}
              className="px-4 py-2 rounded-xl bg-jessmi-yellow hover:bg-jessmi-yellowDark text-jessmi-black font-bold text-xs flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4" />
              PDF Estado de Cuenta
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="p-3.5 rounded-xl border border-jessmi-border bg-white">
          <p className="text-xs text-jessmi-textGray">Comprado</p>
          <p className="text-base font-black text-jessmi-black">
            {formatMoney(estado?.resumen.total_comprado)}
          </p>
        </div>
        <div className="p-3.5 rounded-xl border border-jessmi-border bg-white">
          <p className="text-xs text-jessmi-textGray">Abonado</p>
          <p className="text-base font-black text-jessmi-pagado">
            {formatMoney(estado?.resumen.total_abonado)}
          </p>
        </div>
        <div className="p-3.5 rounded-xl border border-jessmi-border bg-white">
          <p className="text-xs text-jessmi-textGray">Deuda</p>
          <p className="text-base font-black text-jessmi-debe">
            {formatMoney(estado?.resumen.deuda_actual)}
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        {(
          [
            ['CON_DEUDA', `Con deuda (${pedidosConDeuda.length})`],
            ['TODOS', `Todos (${estado?.pedidos.length || 0})`],
            ['ABONOS', `Abonos (${estado?.abonos.length || 0})`],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border ${
              tab === k
                ? 'bg-jessmi-yellowLight border-jessmi-yellowDark text-jessmi-black'
                : 'bg-jessmi-surface border-jessmi-border text-jessmi-textGray'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'ABONOS' ? (
        <div className="border border-jessmi-border rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-jessmi-surface border-b border-jessmi-border text-xs text-jessmi-textGray uppercase">
              <tr>
                <th className="py-2.5 px-4 text-left">Pedido</th>
                <th className="py-2.5 px-4 text-left">Método de Pago</th>
                <th className="py-2.5 px-4 text-left">Fecha / Cobró</th>
                <th className="py-2.5 px-4 text-right">Monto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-jessmi-border">
              {!estado?.abonos.length ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-xs text-jessmi-textGray">
                    No hay abonos registrados.
                  </td>
                </tr>
              ) : (
                estado.abonos.map((a) => (
                  <tr key={a.id}>
                    <td className="py-3 px-4 font-bold text-jessmi-black">{a.pedido_codigo}</td>
                    <td className="py-3 px-4 text-xs font-semibold text-jessmi-darkGray">
                      {formatMetodoPago(a.metodo_pago)}
                    </td>
                    <td className="py-3 px-4 text-xs text-jessmi-textGray">
                      {a.fecha_formateada} • {a.cobrado_por}
                    </td>
                    <td className="py-3 px-4 text-right font-black text-jessmi-pagado">
                      + {formatMoney(a.monto)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="border border-jessmi-border rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-jessmi-surface border-b border-jessmi-border text-xs text-jessmi-textGray uppercase">
              <tr>
                <th className="py-2.5 px-4 text-left">Pedido / Fecha</th>
                <th className="py-2.5 px-4 text-left">Forma de Pago</th>
                <th className="py-2.5 px-4 text-right">Total / Abonó / Saldo</th>
                <th className="py-2.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-jessmi-border">
              {!listaPedidos.length ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-xs text-jessmi-textGray">
                    No hay pedidos en esta pestaña.
                  </td>
                </tr>
              ) : (
                listaPedidos.map((p) => {
                  const tieneDeuda =
                    Number(p.saldo_pendiente) > 0 && p.estado_entrega === 'ENTREGADO';
                  const metodos = formatMetodosList(p.metodos_pago);
                  return (
                    <tr key={p.id}>
                      <td className="py-3 px-4">
                        <span className="font-bold text-jessmi-black">{p.codigo}</span>
                        <span
                          className={`ml-2 px-2 py-0.5 rounded text-[10px] font-bold ${
                            tieneDeuda
                              ? 'bg-jessmi-debeBg text-jessmi-debe'
                              : 'bg-jessmi-pagadoBg text-jessmi-pagado'
                          }`}
                        >
                          {tieneDeuda
                            ? `DEBE ${formatMoney(p.saldo_pendiente)}`
                            : p.estado_entrega === 'PENDIENTE'
                              ? 'EN REPARTO'
                              : 'PAGADO'}
                        </span>
                        <p className="text-xs text-jessmi-textGray mt-0.5">{p.fecha_formateada}</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-jessmi-darkGray font-medium">
                        {metodos || 'Sin pagos aún'}
                      </td>
                      <td className="py-3 px-4 text-right text-xs whitespace-nowrap">
                        <p className="font-bold text-jessmi-black">{formatMoney(p.total_pedido)}</p>
                        <p className="text-jessmi-textGray">
                          Abonó: {formatMoney(p.total_abonado)}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          {tieneDeuda && (
                            <button
                              type="button"
                              onClick={() => {
                                setPedidoAbonar(p);
                                setMonto('');
                                setErrAbono(null);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-jessmi-yellow hover:bg-jessmi-yellowDark text-xs font-bold text-jessmi-black"
                            >
                              Abonar
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setGuiaData({
                                codigo: p.codigo,
                                fecha: p.fecha_formateada,
                                cliente_nombre: estado?.cliente.nombre || '',
                                direccion_entrega: estado?.cliente.direccion,
                                total_pedido: p.total_pedido,
                                items: p.items || [],
                              })
                            }
                            className="px-3 py-1.5 rounded-lg bg-jessmi-yellowLight border border-jessmi-yellowDark/40 text-xs font-bold text-jessmi-black"
                          >
                            Ver {p.items?.length || 0} mat.
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      <GuiaPedidoModal
        pedido={guiaData}
        mostrarNota={false}
        onClose={() => setGuiaData(null)}
      />

      {pedidoAbonar && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setPedidoAbonar(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Abonar a {pedidoAbonar.codigo}</h3>
                <p className="text-xs font-semibold text-jessmi-debe">
                  Saldo pendiente: {formatMoney(maxDeudaPed)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPedidoAbonar(null)}
                className="p-1 rounded-lg hover:bg-jessmi-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMonto(maxDeudaPed.toFixed(2))}
              className="w-full py-2 rounded-xl border border-jessmi-yellowDark text-jessmi-yellowDark font-bold text-xs hover:bg-jessmi-yellowLight"
            >
              Pagar todo ({formatMoney(maxDeudaPed)})
            </button>

            <div>
              <input
                type="number"
                step="0.01"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                placeholder="Monto a abonar (0.00)"
                className="w-full h-11 px-3 rounded-xl border border-jessmi-border text-sm outline-none focus:border-jessmi-yellowDark"
              />
              {esSobrepago && (
                <p className="text-xs text-jessmi-debe mt-1">
                  El abono no puede superar {formatMoney(maxDeudaPed)}
                </p>
              )}
              {errAbono && <p className="text-xs text-jessmi-debe mt-1">{errAbono}</p>}
            </div>

            <SelectorMetodoPago value={metodo} onChange={setMetodo} />

            <button
              type="button"
              onClick={confirmarAbonoPedido}
              disabled={montoNum <= 0 || esSobrepago || saving}
              className="w-full h-11 rounded-xl bg-jessmi-yellow hover:bg-jessmi-yellowDark text-jessmi-black font-bold text-sm disabled:opacity-50"
            >
              {saving ? 'Guardando...' : 'Confirmar Abono'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
