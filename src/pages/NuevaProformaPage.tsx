import { FormEvent, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { clientesApi } from '../api/clientes.api';
import { dashboardApi } from '../api/dashboard.api';
import { proformasApi } from '../api/proformas.api';
import type { CatalogoItem, ClienteResumen, ItemPedido, Proforma } from '../types';
import { formatMoney } from '../utils/formatters';

export function NuevaProformaPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const proformaEditar = (location.state as { proforma?: Proforma } | null)?.proforma;
  const esEdicion = Boolean(id && proformaEditar);

  const [clienteNombre, setClienteNombre] = useState(proformaEditar?.cliente_nombre || '');
  const [clienteTelefono, setClienteTelefono] = useState(proformaEditar?.cliente_telefono || '');
  const [items, setItems] = useState<ItemPedido[]>(() =>
    proformaEditar?.items?.length
      ? proformaEditar.items
      : [{ descripcion: '', cantidad: 1, precio_unitario: 0 }]
  );

  const [clientes, setClientes] = useState<ClienteResumen[]>([]);
  const [catalogo, setCatalogo] = useState<CatalogoItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    clientesApi.listar().then(setClientes).catch(() => undefined);
    dashboardApi.catalogo().then(setCatalogo).catch(() => undefined);
  }, []);

  const total = useMemo(
    () =>
      items.reduce(
        (acc, it) => acc + Number(it.cantidad || 0) * Number(it.precio_unitario || 0),
        0
      ),
    [items]
  );

  const sugerenciasClientes = useMemo(() => {
    const q = clienteNombre.trim().toLowerCase();
    if (q.length < 2) return [];
    return clientes
      .filter((c) => c.nombre.toLowerCase().includes(q) && c.nombre.toLowerCase() !== q)
      .slice(0, 4);
  }, [clienteNombre, clientes]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validItems = items.filter((it) => it.descripcion.trim() && Number(it.cantidad) > 0);
    if (!clienteNombre.trim() || validItems.length === 0) {
      setError('Ingresa el cliente y al menos un material.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      if (esEdicion && id) {
        await proformasApi.editar(id, {
          cliente_nombre: clienteNombre.trim(),
          cliente_telefono: clienteTelefono.trim() || null,
          items: validItems,
        });
      } else {
        await proformasApi.crear({
          cliente_nombre: clienteNombre.trim(),
          cliente_telefono: clienteTelefono.trim() || null,
          items: validItems,
        });
      }
      navigate('/proformas');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar proforma');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-4xl">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/proformas')}
          className="p-2 rounded-xl border border-jessmi-border hover:bg-jessmi-surface"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="text-xl font-black text-jessmi-black">
          {esEdicion ? `Editar ${proformaEditar?.numero}` : 'Nueva Proforma'}
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 rounded-xl border border-jessmi-border bg-white">
        <div>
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
      </div>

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

        <datalist id="jessmi-catalogo-prof">
          {catalogo.map((c) => (
            <option key={c.id} value={c.nombre} />
          ))}
        </datalist>

        <div className="divide-y divide-jessmi-border">
          {items.map((it, idx) => {
            const sub = Number(it.cantidad || 0) * Number(it.precio_unitario || 0);
            return (
              <div key={idx} className="p-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <div className="sm:col-span-6">
                  <input
                    list="jessmi-catalogo-prof"
                    type="text"
                    value={it.descripcion}
                    onChange={(e) => {
                      const val = e.target.value;
                      setItems((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, descripcion: val } : row))
                      );
                    }}
                    placeholder="Descripción"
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
                    className="w-full h-9 px-2.5 rounded-lg border border-jessmi-border text-xs outline-none focus:border-jessmi-yellowDark"
                  />
                </div>
                <div className="sm:col-span-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{formatMoney(sub)}</span>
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

      {error && (
        <p className="text-xs text-jessmi-debe bg-jessmi-debeBg px-3 py-2 rounded-lg font-medium">
          {error}
        </p>
      )}

      <div className="flex items-center justify-between p-4 rounded-xl border border-jessmi-border bg-jessmi-surface">
        <div>
          <p className="text-[11px] font-bold text-jessmi-textGray uppercase">Total Proforma</p>
          <p className="text-2xl font-black text-jessmi-black">{formatMoney(total)}</p>
        </div>
        <button
          type="submit"
          disabled={loading || total <= 0}
          className="h-12 px-6 rounded-xl bg-jessmi-yellow hover:bg-jessmi-yellowDark text-jessmi-black font-bold text-sm disabled:opacity-50"
        >
          {loading ? 'Guardando...' : esEdicion ? 'Guardar Cambios' : 'Guardar Proforma'}
        </button>
      </div>
    </form>
  );
}
