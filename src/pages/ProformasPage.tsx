import { useEffect, useMemo, useState } from 'react';
import { Edit, FileText, Plus, RefreshCw, Search, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { proformasApi } from '../api/proformas.api';
import type { Proforma } from '../types';
import { formatFechaPeru, formatMoney } from '../utils/formatters';
import { generarPdfProforma } from '../utils/pdf/pdfProforma';

export function ProformasPage() {
  const navigate = useNavigate();
  const [proformas, setProformas] = useState<Proforma[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const cargar = async () => {
    setLoading(true);
    try {
      setProformas(await proformasApi.listar());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const filtradas = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return proformas;
    return proformas.filter(
      (p) =>
        p.cliente_nombre.toLowerCase().includes(q) ||
        p.numero.toLowerCase().includes(q)
    );
  }, [proformas, search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-jessmi-black">Proformas</h1>
          <p className="text-xs text-jessmi-textGray">Cotizaciones PDF y conversión rápida a pedido</p>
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
          <button
            type="button"
            onClick={() => navigate('/proformas/nueva')}
            className="px-4 py-2 rounded-xl bg-jessmi-yellow hover:bg-jessmi-yellowDark text-jessmi-black font-bold text-xs flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Nueva Proforma
          </button>
        </div>
      </div>

      <div className="flex items-center border border-jessmi-border rounded-xl px-3 h-10 bg-white max-w-sm">
        <Search className="w-4 h-4 text-jessmi-textGray mr-2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por cliente o PROF-..."
          className="w-full text-xs outline-none bg-transparent"
        />
      </div>

      <div className="border border-jessmi-border rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-jessmi-surface border-b border-jessmi-border text-xs text-jessmi-textGray uppercase">
            <tr>
              <th className="py-2.5 px-4 text-left">Número</th>
              <th className="py-2.5 px-4 text-left">Cliente</th>
              <th className="py-2.5 px-4 text-left">Fecha</th>
              <th className="py-2.5 px-4 text-right">Total</th>
              <th className="py-2.5 px-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-jessmi-border">
            {filtradas.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-xs text-jessmi-textGray">
                  {loading ? 'Cargando proformas...' : 'No hay proformas registradas.'}
                </td>
              </tr>
            ) : (
              filtradas.map((pr) => (
                <tr key={pr.id} className="hover:bg-jessmi-surface/50">
                  <td className="py-3 px-4 font-bold text-jessmi-black whitespace-nowrap">
                    {pr.numero}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-jessmi-black">{pr.cliente_nombre}</p>
                    <p className="text-[11px] text-jessmi-textGray">
                      {pr.items?.length || 0} materiales
                    </p>
                  </td>
                  <td className="py-3 px-4 text-xs text-jessmi-textGray whitespace-nowrap">
                    {formatFechaPeru(pr.fecha_creacion)}
                  </td>
                  <td className="py-3 px-4 text-right font-black text-jessmi-black whitespace-nowrap">
                    {formatMoney(pr.total)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => navigate(`/proformas/editar/${pr.id}`, { state: { proforma: pr } })}
                        className="px-2.5 py-1.5 rounded-lg border border-jessmi-border hover:bg-jessmi-surface text-xs font-semibold flex items-center gap-1"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          navigate('/ventas/nueva', {
                            state: {
                              prefillCliente: pr.cliente_nombre,
                              prefillTelefono: pr.cliente_telefono || '',
                              prefillItems: pr.items || [],
                            },
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-jessmi-border hover:bg-jessmi-surface text-xs font-semibold flex items-center gap-1"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        A Pedido
                      </button>
                      <button
                        type="button"
                        onClick={() => generarPdfProforma(pr)}
                        className="px-3 py-1.5 rounded-lg bg-jessmi-yellow hover:bg-jessmi-yellowDark text-jessmi-black text-xs font-bold flex items-center gap-1"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        PDF
                      </button>
                    </div>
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
