import { FileText, X } from 'lucide-react';
import type { ItemPedido } from '../../types';
import { formatMoney, formatQty } from '../../utils/formatters';
import { generarPdfGuia } from '../../utils/pdf/pdfGuia';

export interface GuiaModalData {
  codigo: string;
  fecha: string;
  cliente_nombre: string;
  direccion_entrega?: string | null;
  nota_pedido?: string | null;
  total_pedido: number;
  items: ItemPedido[];
}

interface Props {
  pedido: GuiaModalData | null;
  mostrarNota?: boolean;
  onClose: () => void;
}

export function GuiaPedidoModal({ pedido, mostrarNota = true, onClose }: Props) {
  if (!pedido) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl max-w-xl w-full p-5 shadow-xl border border-jessmi-border"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-black text-[#1E3A8A]">FERRETERÍA JESSMI</p>
            <p className="text-xs font-bold text-[#B91C1C]">
              N° {pedido.codigo} • {pedido.fecha}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-jessmi-surface text-jessmi-textGray"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-2 text-xs space-y-0.5">
          <p className="font-semibold text-jessmi-black">Señor(es): {pedido.cliente_nombre}</p>
          {pedido.direccion_entrega && (
            <p className="text-jessmi-darkGray">Dirección: {pedido.direccion_entrega}</p>
          )}
        </div>

        <div className="mt-3 border border-[#1E3A8A] rounded-lg overflow-hidden">
          <div className="max-h-72 overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="bg-[#1E3A8A] text-white sticky top-0">
                <tr>
                  <th className="py-2 px-2 text-center w-16">CANT.</th>
                  <th className="py-2 px-2 text-left">DESCRIPCIÓN</th>
                  <th className="py-2 px-2 text-right w-20">P.UNIT</th>
                  <th className="py-2 px-2 text-right w-24">IMPORTE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {pedido.items.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-jessmi-textGray">
                      Sin detalle de materiales.
                    </td>
                  </tr>
                ) : (
                  pedido.items.map((it, idx) => {
                    const sub = it.subtotal ?? Number(it.cantidad) * Number(it.precio_unitario);
                    return (
                      <tr key={it.id || idx}>
                        <td className="py-2 px-2 text-center font-bold">{formatQty(it.cantidad)}</td>
                        <td className="py-2 px-2">{it.descripcion}</td>
                        <td className="py-2 px-2 text-right text-jessmi-darkGray">
                          {Number(it.precio_unitario).toFixed(2)}
                        </td>
                        <td className="py-2 px-2 text-right font-bold">{Number(sub).toFixed(2)}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="text-xs">
            {mostrarNota && pedido.nota_pedido ? (
              <span className="font-bold text-jessmi-debe uppercase">
                NOTA: {pedido.nota_pedido}
              </span>
            ) : (
              <span className="text-jessmi-textGray">{pedido.items.length} ítems</span>
            )}
          </div>
          <div className="border border-[#1E3A8A] rounded-md px-3 py-1 flex items-center gap-2">
            <span className="text-xs font-bold text-[#1E3A8A]">TOTAL</span>
            <span className="text-sm font-black text-jessmi-black">
              {formatMoney(pedido.total_pedido)}
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-xl border border-jessmi-border font-bold text-xs text-jessmi-black hover:bg-jessmi-surface"
          >
            Cerrar
          </button>
          <button
            type="button"
            onClick={() => generarPdfGuia(pedido)}
            className="h-10 rounded-xl bg-jessmi-yellow hover:bg-jessmi-yellowDark font-bold text-xs text-jessmi-black flex items-center justify-center gap-1.5"
          >
            <FileText className="w-4 h-4" />
            PDF Guía
          </button>
        </div>
      </div>
    </div>
  );
}
