import { useEffect, useMemo, useState } from 'react';
import {
  Edit,
  Eye,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { pedidosApi } from '../api/pedidos.api';
import { getCachedServerUrl } from '../api/serverResolver';
import { GuiaModalData, GuiaPedidoModal } from '../components/common/GuiaPedidoModal';
import { useAuth } from '../context/AuthContext';
import type { Pedido } from '../types';
import { formatFechaPeru, formatMoney } from '../utils/formatters';

export function VentasPage() {
  const { activeRole } = useAuth();
  const isAdminView = activeRole === 'ADMIN';
  const navigate = useNavigate();

  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [tabEntrega, setTabEntrega] = useState<'PENDIENTE' | 'ENTREGADO' | 'TODOS'>('PENDIENTE');

  const [guiaData, setGuiaData] = useState<GuiaModalData | null>(null);
  const [evidenciaPedido, setEvidenciaPedido] = useState<Pedido | null>(null);

  const cargar = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await pedidosApi.listar();
      setPedidos(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar pedidos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const filtrados = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pedidos.filter((p) => {
      if (p.estado_entrega === 'ANULADO') return false;
      if (tabEntrega === 'PENDIENTE' && p.estado_entrega !== 'PENDIENTE') return false;
      if (tabEntrega === 'ENTREGADO' && p.estado_entrega !== 'ENTREGADO') return false;
      if (!q) return true;
      return (
        p.cliente_nombre.toLowerCase().includes(q) ||
        p.codigo.toLowerCase().includes(q) ||
        (p.direccion_entrega || '').toLowerCase().includes(q)
      );
    });
  }, [pedidos, search, tabEntrega]);

  const handleAnular = async (p: Pedido) => {
    if (!window.confirm(`¿Anular el pedido ${p.codigo} de ${p.cliente_nombre}?`)) return;
    try {
      await pedidosApi.anular(p.id);
      await cargar();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'No se pudo anular');
    }
  };

  const abrirGuia = (p: Pedido) => {
    setGuiaData({
      codigo: p.codigo,
      fecha: formatFechaPeru(p.fecha_creacion),
      cliente_nombre: p.cliente_nombre,
      direccion_entrega: p.direccion_entrega,
      nota_pedido: p.nota_pedido,
      total_pedido: p.total_pedido,
      items: p.items || [],
    });
  };

  const baseUrl = getCachedServerUrl();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold text-jessmi-textGray uppercase tracking-wider">
            {isAdminView ? 'Mostrador y Reparto' : 'Modo Repartidor'}
          </p>
          <h1 className="text-xl font-black text-jessmi-black">Ventas y Pedidos</h1>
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
          {isAdminView && (
            <button
              type="button"
              onClick={() => navigate('/ventas/nueva')}
              className="px-4 py-2 rounded-xl bg-jessmi-yellow hover:bg-jessmi-yellowDark text-jessmi-black font-bold text-xs flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Crear Venta
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex gap-1.5">
          {(
            [
              ['PENDIENTE', 'En Reparto'],
              ['ENTREGADO', 'Entregados'],
              ['TODOS', 'Todos'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTabEntrega(key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                tabEntrega === key
                  ? 'bg-jessmi-yellowLight border-jessmi-yellowDark text-jessmi-black'
                  : 'bg-jessmi-surface border-jessmi-border text-jessmi-textGray'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center border border-jessmi-border rounded-xl px-3 h-10 bg-white w-full sm:w-72">
          <Search className="w-4 h-4 text-jessmi-textGray mr-2 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar cliente, código o dirección..."
            className="w-full text-xs outline-none bg-transparent"
          />
        </div>
      </div>

      {error && (
        <p className="text-xs text-jessmi-debe bg-jessmi-debeBg px-3 py-2 rounded-lg font-medium">
          {error}
        </p>
      )}

      <div className="border border-jessmi-border rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-jessmi-surface border-b border-jessmi-border text-xs text-jessmi-textGray uppercase">
            <tr>
              <th className="py-2.5 px-4 text-left">Pedido</th>
              <th className="py-2.5 px-4 text-left">Cliente / Dirección</th>
              <th className="py-2.5 px-4 text-left">Estado</th>
              <th className="py-2.5 px-4 text-right">Total / Saldo</th>
              <th className="py-2.5 px-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-jessmi-border">
            {filtrados.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-xs text-jessmi-textGray">
                  {loading ? 'Cargando pedidos...' : 'No hay pedidos en este filtro.'}
                </td>
              </tr>
            ) : (
              filtrados.map((p) => {
                const pagado = p.estado_pago === 'PAGADO' || Number(p.saldo_pendiente) <= 0;
                return (
                  <tr key={p.id} className="hover:bg-jessmi-surface/50">
                    <td className="py-3 px-4 align-top whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => abrirGuia(p)}
                        className="font-bold text-jessmi-black hover:text-jessmi-yellowDark underline-offset-2 hover:underline"
                      >
                        {p.codigo}
                      </button>
                      <p className="text-[11px] text-jessmi-textGray">
                        {formatFechaPeru(p.fecha_creacion)}
                      </p>
                    </td>

                    <td className="py-3 px-4 align-top">
                      <p className="font-semibold text-jessmi-black">{p.cliente_nombre}</p>
                      {p.direccion_entrega && (
                        <p className="text-xs text-jessmi-textGray">{p.direccion_entrega}</p>
                      )}
                      {p.nota_pedido && (
                        <p className="text-[11px] font-bold text-jessmi-debe uppercase mt-0.5">
                          NOTA: {p.nota_pedido}
                        </p>
                      )}
                    </td>

                    <td className="py-3 px-4 align-top whitespace-nowrap">
                      <div className="flex flex-col gap-1 items-start">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            p.estado_entrega === 'ENTREGADO'
                              ? 'bg-jessmi-pagadoBg text-jessmi-pagado'
                              : 'bg-jessmi-yellowLight text-jessmi-black'
                          }`}
                        >
                          {p.estado_entrega}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            pagado
                              ? 'bg-jessmi-pagadoBg text-jessmi-pagado'
                              : 'bg-jessmi-debeBg text-jessmi-debe'
                          }`}
                        >
                          {pagado ? 'PAGADO' : `DEBE ${formatMoney(p.saldo_pendiente)}`}
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                      <p className="font-black text-jessmi-black">{formatMoney(p.total_pedido)}</p>
                      {Number(p.total_abonado) > 0 && (
                        <p className="text-[11px] text-jessmi-pagado">
                          Abonó {formatMoney(p.total_abonado)}
                        </p>
                      )}
                    </td>

                    <td className="py-3 px-4 align-top">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => abrirGuia(p)}
                          className="px-2.5 py-1.5 rounded-lg border border-jessmi-border bg-white hover:bg-jessmi-surface text-xs font-semibold"
                        >
                          Guía
                        </button>

                        {p.estado_entrega === 'PENDIENTE' ? (
                          isAdminView ? (
                            <>
                              <button
                                type="button"
                                onClick={() => navigate(`/ventas/editar/${p.id}`, { state: { pedido: p } })}
                                className="px-2.5 py-1.5 rounded-lg border border-jessmi-border hover:bg-jessmi-surface text-xs font-semibold flex items-center gap-1"
                              >
                                <Edit className="w-3.5 h-3.5" />
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAnular(p)}
                                title="Anular pedido"
                                className="p-1.5 rounded-lg text-jessmi-debe hover:bg-jessmi-debeBg"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/ventas/entregar/${p.id}`, { state: { pedido: p } })
                              }
                              className="px-3 py-1.5 rounded-lg bg-jessmi-yellow hover:bg-jessmi-yellowDark text-jessmi-black text-xs font-bold flex items-center gap-1"
                            >
                              <Truck className="w-3.5 h-3.5" />
                              Entregar / Foto
                            </button>
                          )
                        ) : (
                          <button
                            type="button"
                            onClick={() => setEvidenciaPedido(p)}
                            className="px-2.5 py-1.5 rounded-lg border border-jessmi-border hover:bg-jessmi-surface text-xs font-semibold flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Evidencia
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <GuiaPedidoModal
        pedido={guiaData}
        mostrarNota={true}
        onClose={() => setGuiaData(null)}
      />

      {evidenciaPedido && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setEvidenciaPedido(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-jessmi-black">
                  Evidencia • {evidenciaPedido.codigo}
                </h3>
                <p className="text-xs text-jessmi-textGray">
                  {evidenciaPedido.cliente_nombre} • Entregó:{' '}
                  {evidenciaPedido.entregado_por_nombre || 'Repartidor'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEvidenciaPedido(null)}
                className="p-1 rounded-lg hover:bg-jessmi-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {evidenciaPedido.foto_evidencia_url ? (
              <img
                src={`${baseUrl}${evidenciaPedido.foto_evidencia_url}`}
                alt="Evidencia de entrega"
                className="w-full max-h-96 object-contain rounded-xl border border-jessmi-border bg-jessmi-surface"
              />
            ) : (
              <p className="text-xs text-jessmi-textGray py-6 text-center bg-jessmi-surface rounded-xl">
                Este pedido no tiene foto adjunta.
              </p>
            )}

            {evidenciaPedido.comentario_entrega && (
              <p className="text-xs text-jessmi-darkGray bg-jessmi-surface p-3 rounded-xl">
                <strong>Comentario:</strong> {evidenciaPedido.comentario_entrega}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
