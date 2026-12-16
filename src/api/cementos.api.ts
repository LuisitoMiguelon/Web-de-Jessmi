import { apiRequest } from './httpClient';
import type { CementosResponse } from '../types';

export const cementosApi = {
  obtener: (fecha?: string) => {
    const qs = fecha ? `?fecha=${encodeURIComponent(fecha)}` : '';
    return apiRequest<CementosResponse>(`/api/cementos${qs}`);
  },

  crearProducto: (nombre: string, stock_inicial: number) =>
    apiRequest<{ ok: boolean }>('/api/cementos', {
      method: 'POST',
      body: JSON.stringify({ nombre, stock_inicial }),
    }),

  registrarMovimiento: (payload: {
    cemento_id: string;
    tipo: 'ENTRADA' | 'SALIDA';
    cantidad: number;
    observacion?: string | null;
  }) =>
    apiRequest<{ ok: boolean }>('/api/cementos/movimiento', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
