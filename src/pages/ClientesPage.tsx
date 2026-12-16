import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, RefreshCw, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { clientesApi } from '../api/clientes.api';
import type { ClienteResumen } from '../types';
import { formatMoney } from '../utils/formatters';

export function ClientesPage() {
  const navigate = useNavigate();
  const [clientes, setClientes] = useState<ClienteResumen[]>([]);
  const [filtro, setFiltro] = useState<'todos' | 'con_deuda' | 'al_dia'>('todos');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const cargar = async (f = filtro) => {
    setLoading(true);
    try {
      setClientes(await clientesApi.listar({ filtro: f }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar('todos');
  }, []);

  const filtrados = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return clientes;
    return clientes.filter(
      (c) =>
        c.nombre.toLowerCase().includes(q) ||
        (c.telefono || '').toLowerCase().includes(q)
    );
  }, [clientes, search]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-jessmi-black">Clientes ({filtrados.length})</h1>
          <p className="text-xs text-jessmi-textGray">Historial de pedidos, deudas y abonos</p>
        </div>
        <button
          type="button"
          onClick={() => cargar()}
          className="px-3 py-2 rounded-xl border border-jessmi-border hover:bg-jessmi-surface text-xs font-semibold flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Actualizar
        </button>
      </div>

      <div className="flex flex-wrap gap-2 items-center justify-between">
        <div className="flex gap-1.5">
          {(
            [
              ['todos', 'Todos'],
              ['con_deuda', 'Con deuda'],
              ['al_dia', 'Al día'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setFiltro(k);
                cargar(k);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                filtro === k
                  ? 'bg-jessmi-yellowLight border-jessmi-yellowDark text-jessmi-black'
                  : 'bg-jessmi-surface border-jessmi-border text-jessmi-textGray'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center border border-jessmi-border rounded-xl px-3 h-10 bg-white w-full sm:w-64">
          <Search className="w-4 h-4 text-jessmi-textGray mr-2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar cliente..."
            className="w-full text-xs outline-none bg-transparent"
          />
        </div>
      </div>

      <div className="border border-jessmi-border rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-jessmi-surface border-b border-jessmi-border text-xs text-jessmi-textGray uppercase">
            <tr>
              <th className="py-2.5 px-4 text-left">Cliente</th>
              <th className="py-2.5 px-4 text-left">Teléfono</th>
              <th className="py-2.5 px-4 text-center">Pedidos</th>
              <th className="py-2.5 px-4 text-right">Estado / Deuda</th>
              <th className="py-2.5 px-4 w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-jessmi-border">
            {filtrados.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-xs text-jessmi-textGray">
                  {loading ? 'Cargando clientes...' : 'No se encontraron clientes.'}
                </td>
              </tr>
            ) : (
              filtrados.map((c) => {
                const debe = Number(c.total_deuda) > 0;
                return (
                  <tr
                    key={c.id}
                    onClick={() => navigate(`/clientes/${c.id}`)}
                    className="hover:bg-jessmi-surface/60 cursor-pointer"
                  >
                    <td className="py-3 px-4 font-bold text-jessmi-black">{c.nombre}</td>
                    <td className="py-3 px-4 text-xs text-jessmi-textGray">
                      {c.telefono || 'Sin teléfono'}
                    </td>
                    <td className="py-3 px-4 text-center text-xs font-semibold">
                      {c.total_pedidos}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span
                        className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                          debe
                            ? 'bg-jessmi-debeBg text-jessmi-debe'
                            : 'bg-jessmi-pagadoBg text-jessmi-pagado'
                        }`}
                      >
                        {debe ? `Debe ${formatMoney(c.total_deuda)}` : 'Al día'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-jessmi-textGray">
                      <ChevronRight className="w-4 h-4" />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
