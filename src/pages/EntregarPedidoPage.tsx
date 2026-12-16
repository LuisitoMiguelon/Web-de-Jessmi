import { FormEvent, useState } from 'react';
import { ArrowLeft, Check, Upload } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { pedidosApi } from '../api/pedidos.api';
import { SelectorMetodoPago } from '../components/common/SelectorMetodoPago';
import type { MetodoPago, Pedido } from '../types';
import { formatMoney } from '../utils/formatters';

export function EntregarPedidoPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const pedido = (location.state as { pedido?: Pedido } | null)?.pedido;

  const [foto, setFoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [comentario, setComentario] = useState('');
  const [tipoPago, setTipoPago] = useState<'TOTAL' | 'PARCIAL' | 'FIADO'>('TOTAL');
  const [montoParcial, setMontoParcial] = useState('');
  const [metodo, setMetodo] = useState<MetodoPago>('YAPE_PLIN');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!pedido) {
    return (
      <div className="py-10 text-center space-y-3">
        <p className="text-sm text-jessmi-textGray">No se seleccionó ningún pedido.</p>
        <button
          type="button"
          onClick={() => navigate('/ventas')}
          className="px-4 py-2 rounded-xl bg-jessmi-yellow font-bold text-xs"
        >
          Volver a Ventas
        </button>
      </div>
    );
  }

  const yaPagado = Number(pedido.saldo_pendiente) <= 0 || pedido.estado_pago === 'PAGADO';
  const parcialNum = Number(montoParcial || 0);
  const esSobrepago = !yaPagado && tipoPago === 'PARCIAL' && parcialNum > Number(pedido.saldo_pendiente);
  const parcialInvalido =
    !yaPagado && tipoPago === 'PARCIAL' && (!Number.isFinite(parcialNum) || parcialNum <= 0 || esSobrepago);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (parcialInvalido) return;
    const montoPagado = yaPagado
      ? 0
      : tipoPago === 'TOTAL'
        ? Number(pedido.saldo_pendiente)
        : tipoPago === 'PARCIAL'
          ? parcialNum
          : 0;

    setLoading(true);
    setError(null);
    try {
      await pedidosApi.entregar(pedido.id, {
        comentario: comentario.trim() || 'Entregado conforme',
        monto_pagado: montoPagado,
        metodo_pago: montoPagado > 0 ? metodo : null,
        foto,
      });
      navigate('/ventas');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al confirmar entrega');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-2xl">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/ventas')}
          className="p-2 rounded-xl border border-jessmi-border hover:bg-jessmi-surface"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-xl font-black text-jessmi-black">Entrega: {pedido.codigo}</h1>
          <p className="text-xs text-jessmi-textGray">{pedido.cliente_nombre}</p>
        </div>
      </div>

      <div className="p-4 rounded-xl border border-jessmi-border bg-jessmi-surface space-y-1 text-xs">
        <p>
          <strong>Total del pedido:</strong> {formatMoney(pedido.total_pedido)}
        </p>
        {pedido.direccion_entrega && (
          <p>
            <strong>Dirección:</strong> {pedido.direccion_entrega}
          </p>
        )}
      </div>

      <div>
        <label className="block text-xs font-bold uppercase text-jessmi-textGray mb-2">
          Foto de evidencia (opcional)
        </label>
        <label className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-jessmi-border rounded-xl cursor-pointer hover:bg-jessmi-surface">
          {preview ? (
            <img src={preview} alt="Preview" className="max-h-56 object-contain rounded-lg" />
          ) : (
            <div className="text-center space-y-1">
              <Upload className="w-6 h-6 mx-auto text-jessmi-yellowDark" />
              <p className="text-xs font-semibold text-jessmi-black">Subir foto del material en obra</p>
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0] || null;
              setFoto(f);
              setPreview(f ? URL.createObjectURL(f) : null);
            }}
          />
        </label>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase text-jessmi-textGray mb-1.5">
          Nota / Comentario de entrega
        </label>
        <textarea
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          rows={2}
          placeholder="Ej: Recibió en obra al costado del portón..."
          className="w-full p-3 rounded-xl border border-jessmi-border text-sm outline-none focus:border-jessmi-yellowDark"
        />
      </div>

      {yaPagado ? (
        <div className="p-4 rounded-xl bg-jessmi-pagadoBg border border-jessmi-pagado">
          <p className="text-sm font-black text-jessmi-pagado">PEDIDO YA PAGADO POR ADELANTADO</p>
          <p className="text-xs text-jessmi-black mt-1">
            Total {formatMoney(pedido.total_pedido)} ya cancelado. NO cobrar al cliente, solo confirma la entrega.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {Number(pedido.total_abonado) > 0 && (
            <div className="p-3 rounded-xl bg-jessmi-yellowLight border border-jessmi-yellowDark text-xs font-bold text-jessmi-black">
              Adelantó antes: {formatMoney(pedido.total_abonado)} • Falta cobrar:{' '}
              {formatMoney(pedido.saldo_pendiente)}
            </div>
          )}

          <p className="text-xs font-bold uppercase text-jessmi-textGray">¿Pagó en esta entrega?</p>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['TOTAL', 'Pagó Todo'],
                ['PARCIAL', 'Abonó Algo'],
                ['FIADO', 'No Pagó (Fiado)'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTipoPago(k)}
                className={`py-2.5 rounded-lg text-xs font-bold border ${
                  tipoPago === k
                    ? 'bg-jessmi-yellowLight border-jessmi-yellowDark text-jessmi-black'
                    : 'bg-jessmi-surface border-jessmi-border text-jessmi-textGray'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tipoPago === 'PARCIAL' && (
            <div>
              <input
                type="number"
                step="0.01"
                value={montoParcial}
                onChange={(e) => setMontoParcial(e.target.value)}
                placeholder={`Monto exacto (máx. ${formatMoney(pedido.saldo_pendiente)})`}
                className="w-full h-10 px-3 rounded-lg border border-jessmi-border text-sm outline-none focus:border-jessmi-yellowDark"
              />
              {esSobrepago && (
                <p className="text-xs text-jessmi-debe mt-1">
                  El abono no puede ser mayor a {formatMoney(pedido.saldo_pendiente)}
                </p>
              )}
            </div>
          )}

          {(tipoPago === 'TOTAL' || tipoPago === 'PARCIAL') && (
            <SelectorMetodoPago value={metodo} onChange={setMetodo} />
          )}
        </div>
      )}

      {error && (
        <p className="text-xs text-jessmi-debe bg-jessmi-debeBg px-3 py-2 rounded-lg font-medium">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading || parcialInvalido}
        className="w-full h-12 rounded-xl bg-jessmi-yellow hover:bg-jessmi-yellowDark text-jessmi-black font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
      >
        <Check className="w-4 h-4" />
        {loading ? 'Guardando...' : 'Confirmar Entrega y Guardar'}
      </button>
    </form>
  );
}
