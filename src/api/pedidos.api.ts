import { apiRequest } from './httpClient';
import type { ItemPedido, MetodoPago, Pedido } from '../types';

export const pedidosApi = {
  listar: () => apiRequest<Pedido[]>('/api/pedidos'),

  crear: (payload: {
    cliente_nombre: string;
    cliente_telefono?: string | null;
    direccion_entrega?: string | null;
    nota_pedido?: string | null;
    items: ItemPedido[];
    pago_inicial_tipo?: 'NINGUNO' | 'TOTAL' | 'PARCIAL';
    monto_abonado?: number;
    metodo_pago?: MetodoPago;
  }) =>
    apiRequest<{ pedido_id: string; codigo: string; total: number }>('/api/pedidos', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  editar: (
    id: string,
    payload: {
      cliente_nombre: string;
      cliente_telefono?: string | null;
      direccion_entrega?: string | null;
      nota_pedido?: string | null;
      items: ItemPedido[];
    }
  ) =>
    apiRequest<{ ok: boolean }>(`/api/pedidos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  anular: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/pedidos/${id}/anular`, {
      method: 'PATCH',
    }),

  entregar: (
    id: string,
    payload: {
      comentario: string;
      monto_pagado: number;
      metodo_pago?: MetodoPago | null;
      foto?: File | null;
    }
  ) => {
    const fd = new FormData();
    fd.append('comentario', payload.comentario || 'Entregado conforme');
    fd.append('monto_pagado', String(payload.monto_pagado || 0));
    if (payload.metodo_pago) {
      fd.append('metodo_pago', payload.metodo_pago);
    }
    if (payload.foto) {
      fd.append('foto', payload.foto);
    }
    return apiRequest<{
      nuevo_saldo: number;
      estado_pago: string;
      estado_entrega: string;
      foto_evidencia_url?: string | null;
    }>(`/api/pedidos/${id}/entregar`, {
      method: 'POST',
      body: fd,
    });
  },
};
