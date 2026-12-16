import { apiRequest } from './httpClient';
import type { ItemPedido, Proforma } from '../types';

export const proformasApi = {
  listar: () => apiRequest<Proforma[]>('/api/proformas'),

  crear: (payload: {
    cliente_nombre: string;
    cliente_telefono?: string | null;
    items: ItemPedido[];
  }) =>
    apiRequest<Proforma>('/api/proformas', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  editar: (
    id: string,
    payload: {
      cliente_nombre: string;
      cliente_telefono?: string | null;
      items: ItemPedido[];
    }
  ) =>
    apiRequest<Proforma>(`/api/proformas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};
