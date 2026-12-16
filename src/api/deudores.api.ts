import { apiRequest } from './httpClient';
import type { Deudor, MetodoPago } from '../types';

export const deudoresApi = {
  listar: (params?: { search?: string; orden?: string; diasMin?: number }) => {
    const q = new URLSearchParams();
    if (params?.search) q.set('search', params.search);
    if (params?.orden) q.set('orden', params.orden);
    if (params?.diasMin && params.diasMin > 0) q.set('dias_min', String(params.diasMin));
    const qs = q.toString();
    return apiRequest<Deudor[]>(`/api/deudores${qs ? `?${qs}` : ''}`);
  },

  abonar: (
    clienteId: string,
    payload: {
      monto: number;
      metodo_pago: MetodoPago;
      pedido_id?: string | null;
      referencia?: string | null;
    }
  ) =>
    apiRequest<{ deuda_restante: number }>(`/api/deudores/${clienteId}/abonar`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
