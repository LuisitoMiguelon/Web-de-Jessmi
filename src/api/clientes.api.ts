import { apiRequest } from './httpClient';
import type { ClienteEstadoCuenta, ClienteResumen } from '../types';

export const clientesApi = {
  listar: (params?: { search?: string; filtro?: string }) => {
    const q = new URLSearchParams();
    if (params?.search) q.set('search', params.search);
    if (params?.filtro) q.set('filtro', params.filtro);
    const qs = q.toString();
    return apiRequest<ClienteResumen[]>(`/api/clientes${qs ? `?${qs}` : ''}`);
  },

  estadoCuenta: (clienteId: string) =>
    apiRequest<ClienteEstadoCuenta>(`/api/clientes/${clienteId}/estado-cuenta`),
};
