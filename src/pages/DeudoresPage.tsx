import { useEffect, useMemo, useState } from 'react';
import { FileText, RefreshCw, Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { clientesApi } from '../api/clientes.api';
import { deudoresApi } from '../api/deudores.api';
import { SelectorMetodoPago } from '../components/common/SelectorMetodoPago';
import type { ClientePedidoDetalle, Deudor, MetodoPago } from '../types';
import { formatMoney } from '../utils/formatters';
import { generarPdfDeudores } from '../utils/pdf/pdfReportes';

const FILTROS = [
  { key: 'monto_desc', label: 'Mayor deuda', diasMin: 0 },
  { key: 'antiguedad_desc', label: 'Más antiguos', diasMin: 0 },
  { key: 'antiguedad_15', label: '+15 días', diasMin: 15 },
  { key: 'antiguedad_30', label: '+30 días', diasMin: 30 },
  { key: 'nombre_asc', label: 'A - Z', diasMin: 0 },
] as const;

export function DeudoresPage() {
  const navigate = useNavigate();
  const [deudores, setDeudores] = useState<Deudor[]>([]);
  const [filtroIdx, setFiltroIdx] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [abonarCliente, setAbonarCliente] = useState<Deudor | null>(null);
  const [pedidosCliente, setPedidosCliente] = useState<ClientePedidoDetalle[]>([]);
  const [pedidoId, setPedidoId] = useState<string>('');
  const [monto, setMonto] = useState('');
  const [metodo, setMetodo] = useState<MetodoPago>('YAPE_PLIN');
  const [saving, setSaving] = useState(false);
  const [abonoErr, setAbonoErr] = useState<string | null>(null);

  const cargar = async (idx = filtroIdx) => {
    setLoading(true);
    try {
      const f = FILTROS[idx];
      const orden = f.key.startsWith('antiguedad') ? 'antiguedad_desc' : f.key;
      setDeudores(await deudoresApi.listar({ orden, diasMin: f.diasMin }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar(0);
  }, []);

  const filtrados = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return deudores;
    return deudores.filter(
      (d) =>
        d.nombre.toLowerCase().includes(q) ||
        (d.telefono || '').toLowerCase().includes(q)
    );
  }, [deudores, search]);

  const totalDeuda = useMemo(
    () => filtrados.reduce((acc, d) => acc + Number(d.total_deuda || 0), 0),
    [filtrados]
  );

  const abrirAbono = async (d: Deudor) => {
    setAbonarCliente(d);
    setPedidoId('');
    setMonto('');
    setAbonoErr(null);
    setPedidosCliente([]);
    try {
      const est = await clientesApi.estadoCuenta(d.id);
      setPedidosCliente(
        est.pedidos.filter((p) => p.estado_entrega === 'ENTREGADO' && Number(p.saldo_pendiente) > 0)
      );
    } catch {
      // Silencioso; sigue permitiendo abono automático
    }
  };

  const pedidoSel = pedidosCliente.find((p) => p.id === pedidoId);
  const deudaMax = pedidoSel ? Number(pedidoSel.saldo_pendiente) : Number(abonarCliente?.total_deuda || 0);
  const montoNum = Number(monto || 0);
  const esSobrepago = montoNum > deudaMax;
  const abonoValido = montoNum > 0 && !esSobrepago;

  const confirmarAbono = async () => {
    if (!abonarCliente || !abonoValido) return;
    setSaving(true);
    setAbonoErr(null);
    try {
      await deudoresApi.abonar(abonarCliente.id, {
        monto: montoNum,
        metodo_pago: metodo,
        pedido_id: pedidoId || null,
      });
      setAbonarCliente(null);
      await cargar();
    } catch (err) {
      setAbonoErr(err instanceof Error ? err.message : 'Error al registrar abono');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-jessmi-black">
            Deudores ({filtrados.length})
          </h1>
          <p className="text-xs text-jessmi-debe font-bold">
            Total por cobrar: {formatMoney(totalDeuda)}
          </p>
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
            onClick={() => generarPdfDeudores(filtrados)}
            disabled={filtrados.length === 0}
            className="px-4 py-2 rounded-xl bg-jessmi-yellow hover:bg-jessmi-yellowDark text-jessmi-black font-bold text-xs flex items-center gap-1.5 disabled:opacity-50"
          >
            <FileText className="w-4 h-4" />
            PDF Deudores
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 items-center justify-between">
        <div className="flex flex-wrap gap-1.5">
          {FILTROS.map((f, i) => (
            <button
              key={f.key}
              type="button"
              onClick={() => {
                setFiltroIdx(i);
                cargar(i);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                filtroIdx === i
                  ? 'bg-jessmi-yellowLight border-jessmi-yellowDark text-jessmi-black'
                  : 'bg-jessmi-surface border-jessmi-border text-jessmi-textGray'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center border border-jessmi-border rounded-xl px-3 h-10 bg-white w-full sm:w-64">
          <Search className="w-4 h-4 text-jessmi-textGray mr-2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar cliente o teléfono..."
            className="w-full text-xs outline-none bg-transparent"
          />
        </div>
      </div>

      <div className="border border-jessmi-border rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-jessmi-surface border-b border-jessmi-border text-xs text-jessmi-textGray uppercase">
            <tr>
              <th className="py-2.5 px-4 text-left">Cliente</th>
              <th className="py-2.5 px-4 text-left">Pedidos / Antigüedad</th>
              <th className="py-2.5 px-4 text-right">Deuda</th>
              <th className="py-2.5 px-4 text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-jessmi-border">
            {filtrados.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-10 text-center text-xs text-jessmi-textGray">
                  {loading ? 'Cargando deudores...' : 'No hay clientes con deuda pendiente.'}
                </td>
              </tr>
            ) : (
              filtrados.map((d) => (
                <tr key={d.id} className="hover:bg-jessmi-surface/50">
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => navigate(`/clientes/${d.id}`)}
                      className="font-bold text-jessmi-black hover:text-jessmi-yellowDark hover:underline text-left"
                    >
                      {d.nombre}
                    </button>
                    {d.telefono && <p className="text-xs text-jessmi-textGray">Telf: {d.telefono}</p>}
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <span
                      className={`px-2 py-0.5 rounded-md font-semibold ${
                        d.dias_deuda >= 15
                          ? 'bg-jessmi-debeBg text-jessmi-debe'
                          : 'bg-jessmi-surface text-jessmi-textGray'
                      }`}
                    >
                      {d.dias_deuda}d • {d.pedidos_pendientes} ped.
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-black text-jessmi-debe whitespace-nowrap">
                    {formatMoney(d.total_deuda)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => abrirAbono(d)}
                      className="px-4 py-1.5 rounded-lg bg-jessmi-yellow hover:bg-jessmi-yellowDark text-jessmi-black text-xs font-bold"
                    >
                      Abonar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {abonarCliente && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setAbonarCliente(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-jessmi-black">Registrar Abono</h3>
                <p className="text-xs text-jessmi-textGray">{abonarCliente.nombre}</p>
              </div>
              <button
                type="button"
                onClick={() => setAbonarCliente(null)}
                className="p-1 rounded-lg hover:bg-jessmi-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-jessmi-debeBg flex justify-between items-center">
              <span className="text-xs font-medium text-jessmi-darkGray">
                {pedidoSel ? `Saldo ${pedidoSel.codigo}:` : 'Deuda actual:'}
              </span>
              <span className="text-base font-black text-jessmi-debe">{formatMoney(deudaMax)}</span>
            </div>

            {pedidosCliente.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-bold text-jessmi-textGray">
                  ¿A qué pedido aplicar el abono?
                </p>
                {pedidosCliente.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setPedidoId('')}
                    className={`w-full px-3 py-2 rounded-lg border text-xs flex justify-between ${
                      pedidoId === ''
                        ? 'bg-jessmi-yellowLight border-jessmi-yellowDark font-bold'
                        : 'bg-jessmi-surface border-jessmi-border'
                    }`}
                  >
                    <span>Automático (del más antiguo)</span>
                    <span>{formatMoney(abonarCliente.total_deuda)}</span>
                  </button>
                )}
                {pedidosCliente.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPedidoId(p.id)}
                    className={`w-full px-3 py-2 rounded-lg border text-xs flex justify-between ${
                      pedidoId === p.id
                        ? 'bg-jessmi-yellowLight border-jessmi-yellowDark font-bold'
                        : 'bg-jessmi-surface border-jessmi-border'
                    }`}
                  >
                    <span>{p.codigo}</span>
                    <span>Debe {formatMoney(p.saldo_pendiente)}</span>
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setMonto(deudaMax.toFixed(2))}
              className="w-full py-2 rounded-xl border border-jessmi-yellowDark text-jessmi-yellowDark font-bold text-xs hover:bg-jessmi-yellowLight"
            >
              Pagar todo ({formatMoney(deudaMax)})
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
                  El abono no puede superar {formatMoney(deudaMax)}
                </p>
              )}
              {abonoErr && <p className="text-xs text-jessmi-debe mt-1">{abonoErr}</p>}
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-bold text-jessmi-textGray">¿Cómo entrega el dinero?</p>
              <SelectorMetodoPago value={metodo} onChange={setMetodo} />
            </div>

            <button
              type="button"
              onClick={confirmarAbono}
              disabled={!abonoValido || saving}
              className="w-full h-11 rounded-xl bg-jessmi-yellow hover:bg-jessmi-yellowDark text-jessmi-black font-bold text-sm disabled:opacity-50"
            >
              {saving ? 'Registrando...' : 'Confirmar Abono'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
