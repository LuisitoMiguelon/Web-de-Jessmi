import { FormEvent, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, History, Plus, RefreshCw, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cementosApi } from '../api/cementos.api';
import type { CementosResponse, CementoStock } from '../types';
import { formatQty } from '../utils/formatters';

export function InventarioPage() {
  const navigate = useNavigate();
  const [data, setData] = useState<CementosResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const [movModal, setMovModal] = useState<{
    item: CementoStock;
    tipo: 'ENTRADA' | 'SALIDA';
  } | null>(null);
  const [cantMov, setCantMov] = useState('');
  const [obsMov, setObsMov] = useState('');

  const [nuevoModal, setNuevoModal] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevoStock, setNuevoStock] = useState('0');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = async () => {
    setLoading(true);
    try {
      setData(await cementosApi.obtener());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const guardarMov = async (e: FormEvent) => {
    e.preventDefault();
    if (!movModal) return;
    const c = Number(cantMov);
    if (!Number.isFinite(c) || c <= 0) return;
    setSaving(true);
    setError(null);
    try {
      await cementosApi.registrarMovimiento({
        cemento_id: movModal.item.id,
        tipo: movModal.tipo,
        cantidad: c,
        observacion: obsMov.trim() || null,
      });
      setMovModal(null);
      await cargar();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al registrar movimiento');
    } finally {
      setSaving(false);
    }
  };

  const crearProducto = async (e: FormEvent) => {
    e.preventDefault();
    if (nuevoNombre.trim().length < 2) return;
    setSaving(true);
    setError(null);
    try {
      await cementosApi.crearProducto(nuevoNombre.trim(), Number(nuevoStock || 0));
      setNuevoModal(false);
      setNuevoNombre('');
      setNuevoStock('0');
      await cargar();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear producto');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-jessmi-black">Inventario</h1>
          <p className="text-xs text-jessmi-textGray">
            Stock en tiempo real (descuenta automático al vender)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/inventario/flujo')}
            className="px-3 py-2 rounded-xl border border-jessmi-border hover:bg-jessmi-surface text-xs font-bold flex items-center gap-1.5"
          >
            <History className="w-3.5 h-3.5" />
            Ver Flujo
          </button>
          <button
            type="button"
            onClick={cargar}
            className="px-3 py-2 rounded-xl border border-jessmi-border hover:bg-jessmi-surface text-xs font-semibold flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setNuevoModal(true);
            }}
            className="px-4 py-2 rounded-xl bg-jessmi-yellow hover:bg-jessmi-yellowDark text-jessmi-black font-bold text-xs flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Nuevo Producto
          </button>
        </div>
      </div>

      <div className="border border-jessmi-border rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-jessmi-surface border-b border-jessmi-border text-xs text-jessmi-textGray uppercase">
            <tr>
              <th className="py-2.5 px-4 text-left">Producto</th>
              <th className="py-2.5 px-4 text-left">Último movimiento</th>
              <th className="py-2.5 px-4 text-right">Stock Actual</th>
              <th className="py-2.5 px-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-jessmi-border">
            {!data?.stock.length ? (
              <tr>
                <td colSpan={4} className="py-10 text-center text-xs text-jessmi-textGray">
                  {loading ? 'Cargando inventario...' : 'No hay productos en inventario.'}
                </td>
              </tr>
            ) : (
              data.stock.map((s) => {
                const neg = Number(s.stock_actual) < 0;
                return (
                  <tr key={s.id} className="hover:bg-jessmi-surface/50">
                    <td className="py-3 px-4 font-bold text-jessmi-black">{s.nombre}</td>
                    <td className="py-3 px-4 text-xs text-jessmi-textGray">{s.actualizado_en}</td>
                    <td
                      className={`py-3 px-4 text-right text-base font-black ${
                        neg ? 'text-jessmi-debe' : 'text-jessmi-black'
                      }`}
                    >
                      {formatQty(s.stock_actual)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setError(null);
                            setCantMov('');
                            setObsMov('');
                            setMovModal({ item: s, tipo: 'ENTRADA' });
                          }}
                          className="px-3 py-1.5 rounded-lg bg-jessmi-pagadoBg text-jessmi-pagado text-xs font-bold flex items-center gap-1"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                          Entrada
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setError(null);
                            setCantMov('');
                            setObsMov('');
                            setMovModal({ item: s, tipo: 'SALIDA' });
                          }}
                          className="px-3 py-1.5 rounded-lg bg-jessmi-debeBg text-jessmi-debe text-xs font-bold flex items-center gap-1"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                          Salida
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

      {movModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setMovModal(null)}
        >
          <form
            onSubmit={guardarMov}
            className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">
                {movModal.tipo === 'ENTRADA' ? 'Entrada' : 'Salida'} • {movModal.item.nombre}
              </h3>
              <button type="button" onClick={() => setMovModal(null)}>
                <X className="w-5 h-5 text-jessmi-textGray" />
              </button>
            </div>
            <input
              type="number"
              step="0.01"
              value={cantMov}
              onChange={(e) => setCantMov(e.target.value)}
              placeholder="Cantidad"
              required
              className="w-full h-10 px-3 rounded-xl border border-jessmi-border text-sm outline-none focus:border-jessmi-yellowDark"
            />
            <input
              type="text"
              value={obsMov}
              onChange={(e) => setObsMov(e.target.value)}
              placeholder="Observación (opcional)"
              className="w-full h-10 px-3 rounded-xl border border-jessmi-border text-sm outline-none focus:border-jessmi-yellowDark"
            />
            {error && <p className="text-xs text-jessmi-debe">{error}</p>}
            <button
              type="submit"
              disabled={saving}
              className="w-full h-11 rounded-xl bg-jessmi-yellow hover:bg-jessmi-yellowDark font-bold text-sm text-jessmi-black"
            >
              {saving ? 'Guardando...' : 'Confirmar'}
            </button>
          </form>
        </div>
      )}

      {nuevoModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setNuevoModal(false)}
        >
          <form
            onSubmit={crearProducto}
            className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Nuevo Producto en Inventario</h3>
              <button type="button" onClick={() => setNuevoModal(false)}>
                <X className="w-5 h-5 text-jessmi-textGray" />
              </button>
            </div>
            <input
              type="text"
              value={nuevoNombre}
              onChange={(e) => setNuevoNombre(e.target.value)}
              placeholder="Ej: Fierro 1/4 Aceros"
              required
              className="w-full h-10 px-3 rounded-xl border border-jessmi-border text-sm outline-none focus:border-jessmi-yellowDark"
            />
            <input
              type="number"
              step="0.01"
              value={nuevoStock}
              onChange={(e) => setNuevoStock(e.target.value)}
              placeholder="Stock inicial"
              className="w-full h-10 px-3 rounded-xl border border-jessmi-border text-sm outline-none focus:border-jessmi-yellowDark"
            />
            {error && <p className="text-xs text-jessmi-debe">{error}</p>}
            <button
              type="submit"
              disabled={saving}
              className="w-full h-11 rounded-xl bg-jessmi-yellow hover:bg-jessmi-yellowDark font-bold text-sm text-jessmi-black"
            >
              {saving ? 'Creando...' : 'Agregar Producto'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
