import { FormEvent, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { clientesApi } from '../api/clientes.api';
import { dashboardApi } from '../api/dashboard.api';
import { pedidosApi } from '../api/pedidos.api';
import { SelectorMetodoPago } from '../components/common/SelectorMetodoPago';
import type { CatalogoItem, ClienteResumen, ItemPedido, MetodoPago, Pedido } from '../types';
import { formatMoney } from '../utils/formatters';

interface LocationState {
  pedido?: Pedido;
  prefillCliente?: string;
  prefillTelefono?: string;
  prefillItems?: ItemPedido[];
}

export function NuevaVentaPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state as LocationState | null) || {};
  const pedidoEditar = state.pedido;
  const esEdicion = Boolean(id && pedidoEditar);

  const [clienteNombre, setClienteNombre] = useState(
    pedidoEditar?.cliente_nombre || state.prefillCliente || ''
  );
  const [clienteTelefono, setClienteTelefono] = useState(
    pedidoEditar?.cliente_telefono || state.prefillTelefono || ''
  );
  const [direccion, setDireccion] = useState(pedidoEditar?.direccion_entrega || '');
  const [nota, setNota] = useState(pedidoEditar?.nota_pedido || '');
  const [items, setItems] = useState<ItemPedido[]>(() => {
    if (pedidoEditar?.items?.length) return pedidoEditar.items;
    if (state.prefillItems?.length) return state.prefillItems;
    return [{ descripcion: '', cantidad: 1, precio_unitario: 0 }];
  });

  const [clientes, setClientes] = useState<ClienteResumen[]>([]);
  const [catalogo, setCatalogo] = useState<CatalogoItem[]>([]);

  const [pagoTipo, setPagoTipo] = useState<'NINGUNO' | 'TOTAL' | 'PARCIAL'>('NINGUNO');
  const [montoAdelanto, setMontoAdelanto] = useState('');
  const [metodoPago, setMetodoPago] = useState<MetodoPago>('YAPE_PLIN');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    clientesApi.listar().then(setClientes).catch(() => undefined);
    dashboardApi.catalogo().then(setCatalogo).catch(() => undefined);
  }, []);

  const totalPedido = useMemo(
    () =>
      items.reduce(
        (acc, it) => acc + Number(it.cantidad || 0) * Number(it.precio_unitario || 0),
        0
      ),
    [items]
  );

  const adelantoNum = Number(montoAdelanto || 0);
  const adelantoInvalido =
    !esEdicion &&
    pagoTipo === 'PARCIAL' &&
    (!Number.isFinite(adelantoNum) || adelantoNum <= 0 || adelantoNum >= totalPedido);

  const sugerenciasClientes = useMemo(() => {
    const q = clienteNombre.trim().toLowerCase();
    if (q.length < 2) return [];
    return clientes
      .filter((c) => c.nombre.toLowerCase().includes(q) && c.nombre.toLowerCase() !== q)
      .slice(0, 4);
  }, [clienteNombre, clientes]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validItems = items.filter(
      (it) => it.descripcion.trim() && Number(it.cantidad) > 0 && Number(it.precio_unitario) >= 0
    );
    if (!clienteNombre.trim() || validItems.length === 0 || totalPedido <= 0) {
      setError('Ingresa el cliente y al menos un material con precio válido.');
      return;
    }
    if (adelantoInvalido) {
      setError('El adelanto parcial debe ser mayor a 0 y menor al total del pedido.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      if (esEdicion && id) {
        await pedidosApi.editar(id, {
          cliente_nombre: clienteNombre.trim(),
          cliente_telefono: clienteTelefono.trim() || null,
          direccion_entrega: direccion.trim() || null,
          nota_pedido: nota.trim().toUpperCase() || null,
          items: validItems,
        });
      } else {
        await pedidosApi.crear({
          cliente_nombre: clienteNombre.trim(),
          cliente_telefono: clienteTelefono.trim() || null,
          direccion_entrega: direccion.trim() || null,
          nota_pedido: nota.trim().toUpperCase() || null,
          items: validItems,
          pago_inicial_tipo: pagoTipo,
          monto_abonado: pagoTipo === 'PARCIAL' ? adelantoNum : undefined,
          metodo_pago: pagoTipo === 'NINGUNO' ? undefined : metodoPago,
        });
      }
      navigate('/ventas');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el pedido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-4xl">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/ventas')}
          className="p-2 rounded-xl border border-jessmi-border hover:bg-jessmi-surface"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-xl font-black text-jessmi-black">
          {esEdicion ? `Editar ${pedidoEditar?.codigo}` : 'Nueva Venta / Pedido'}
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 rounded-xl border border-jessmi-border bg-white">
        <div className="relative">
          <label className="text-[11px] font-bold text-jessmi-textGray uppercase">Cliente *</label>
          <input
            type="text"
            value={clienteNombre}
            onChange={(e) => setClienteNombre(e.target.value)}
            placeholder="Nombre del cliente"
            className="mt-1 w-full h-10 px-3 rounded-lg border border-jessmi-border text-sm outline-none focus:border-jessmi-yellowDark"
          />
          {sugerenciasClientes.length > 0 && (
            <div className="mt-1 border border-jessmi-border rounded-lg bg-white divide-y divide-jessmi-border shadow-sm">
              {sugerenciasClientes.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setClienteNombre(c.nombre);
                    if (c.telefono) setClienteTelefono(c.telefono);
                    if (c.direccion && !direccion) setDireccion(c.direccion);
                  }}
                  className="w-full text-left px-3 py-1.5 text-xs hover:bg-jessmi-yellowLight flex justify-between"
                >
                  <span className="font-semibold">{c.nombre}</span>
                  <span className="text-jessmi-textGray">{c.telefono || ''}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="text-[11px] font-bold text-jessmi-textGray uppercase">Teléfono</label>
          <input
            type="text"
            value={clienteTelefono}
            onChange={(e) => setClienteTelefono(e.target.value)}
            placeholder="Opcional"
            className="mt-1 w-full h-10 px-3 rounded-lg border border-jessmi-border text-sm outline-none focus:border-jessmi-yellowDark"
          />
        </div>

        <div>
          <label className="text-[11px] font-bold text-jessmi-textGray uppercase">
            Dirección de entrega
          </label>
          <input
            type="text"
            value={direccion}
            onChange={(e) => setDireccion(e.target.value)}
            placeholder="Ej: Mz B Lt 5..."
            className="mt-1 w-full h-10 px-3 rounded-lg border border-jessmi-border text-sm outline-none focus:border-jessmi-yellowDark"
          />
        </div>

        <div>
          <label className="text-[11px] font-bold text-jessmi-textGray uppercase">
            Nota (en guía de ventas)
          </label>
          <input
            type="text"
            value={nota}
            onChange={(e) => setNota(e.target.value.toUpperCase())}
            placeholder="Ej: HACER GUÍA / DEJAR EN PORTÓN"
            className="mt-1 w-full h-10 px-3 rounded-lg border border-jessmi-border text-sm uppercase outline-none focus:border-jessmi-yellowDark"
          />
        </div>
      </div>

      {/* Tabla de materiales */}
      <div className="border border-jessmi-border rounded-xl overflow-hidden bg-white">
        <div className="px-4 py-3 bg-jessmi-surface border-b border-jessmi-border flex items-center justify-between">
          <span className="text-xs font-bold uppercase text-jessmi-textGray">Materiales</span>
          <button
            type="button"
            onClick={() =>
              setItems((prev) => [...prev, { descripcion: '', cantidad: 1, precio_unitario: 0 }])
            }
            className="px-3 py-1.5 rounded-lg bg-jessmi-yellowLight border border-jessmi-yellowDark text-xs font-bold text-jessmi-black flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            Agregar ítem
          </button>
        </div>

        <datalist id="jessmi-catalogo">
          {catalogo.map((c) => (
            <option key={c.id} value={c.nombre} />
          ))}
        </datalist>

        <div className="divide-y divide-jessmi-border">
          {items.map((it, idx) => {
            const sub = Number(it.cantidad || 0) * Number(it.precio_unitario || 0);
            return (
              <div
                key={idx}
                className="p-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
              >
                <div className="sm:col-span-6">
                  <input
                    list="jessmi-catalogo"
                    type="text"
                    value={it.descripcion}
                    onChange={(e) => {
                      const val = e.target.value;
                      setItems((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, descripcion: val } : row))
                      );
                    }}
                    placeholder="Descripción del material"
                    className="w-full h-9 px-2.5 rounded-lg border border-jessmi-border text-xs outline-none focus:border-jessmi-yellowDark"
                  />
                </div>
                <div className="sm:col-span-2">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={it.cantidad}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setItems((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, cantidad: val } : row))
                      );
                    }}
                    placeholder="Cant."
                    className="w-full h-9 px-2.5 rounded-lg border border-jessmi-border text-xs outline-none focus:border-jessmi-yellowDark"
                  />
                </div>
                <div className="sm:col-span-2">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={it.precio_unitario}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setItems((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, precio_unitario: val } : row))
                      );
                    }}
                    placeholder="P. Unit"
                    className="w-full h-9 px-2.5 rounded-lg border border-jessmi-border text-xs outline-none focus:border-jessmi-yellowDark"
                  />
                </div>
                <div className="sm:col-span-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-jessmi-black">{formatMoney(sub)}</span>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-1.5 text-jessmi-debe hover:bg-jessmi-debeBg rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pago adelantado (solo al crear) */}
      {!esEdicion && (
        <div className="p-4 rounded-xl border border-jessmi-border bg-white space-y-3">
          <p className="text-[11px] font-bold uppercase text-jessmi-textGray">
            ¿Pagó por adelantado?
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['NINGUNO', 'Al entregar'],
                ['TOTAL', 'Pagó todo'],
                ['PARCIAL', 'Abonó algo'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setPagoTipo(k)}
                className={`py-2.5 rounded-lg text-xs font-bold border ${
                  pagoTipo === k
                    ? 'bg-jessmi-yellowLight border-jessmi-yellowDark text-jessmi-black'
                    : 'bg-jessmi-surface border-jessmi-border text-jessmi-textGray'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {pagoTipo === 'PARCIAL' && (
            <div>
              <input
                type="number"
                step="0.01"
                value={montoAdelanto}
                onChange={(e) => setMontoAdelanto(e.target.value)}
                placeholder="Monto que adelantó (ej: 100.00)"
                className="w-full h-10 px-3 rounded-lg border border-jessmi-border text-sm outline-none focus:border-jessmi-yellowDark"
              />
              {montoAdelanto && adelantoNum >= totalPedido && totalPedido > 0 && (
                <p className="text-xs text-jessmi-debe mt-1">
                  Si pagó todo el pedido, selecciona "Pagó todo".
                </p>
              )}
              {adelantoNum > 0 && adelantoNum < totalPedido && (
                <p className="text-xs text-jessmi-pagado font-semibold mt-1">
                  Faltará cobrar al entregar: {formatMoney(totalPedido - adelantoNum)}
                </p>
              )}
            </div>
          )}

          {(pagoTipo === 'TOTAL' || pagoTipo === 'PARCIAL') && (
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-jessmi-textGray">¿Cómo pagó?</p>
              <SelectorMetodoPago value={metodoPago} onChange={setMetodoPago} />
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="text-xs text-jessmi-debe bg-jessmi-debeBg px-3 py-2 rounded-lg font-medium">
          {error}
        </p>
      )}

      <div className="flex items-center justify-between p-4 rounded-xl border border-jessmi-border bg-jessmi-surface">
        <div>
          <p className="text-[11px] font-bold text-jessmi-textGray uppercase">Total del Pedido</p>
          <p className="text-2xl font-black text-jessmi-black">{formatMoney(totalPedido)}</p>
        </div>
        <button
          type="submit"
          disabled={loading || adelantoInvalido || totalPedido <= 0}
          className="h-12 px-6 rounded-xl bg-jessmi-yellow hover:bg-jessmi-yellowDark text-jessmi-black font-bold text-sm disabled:opacity-50"
        >
          {loading ? 'Guardando...' : esEdicion ? 'Guardar Cambios' : 'Crear Pedido'}
        </button>
      </div>
    </form>
  );
}
