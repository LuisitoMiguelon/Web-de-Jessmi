import { apiRequest } from './httpClient';
import type { RolUsuario, Usuario } from '../types';

export const usuariosApi = {
  listar: () => apiRequest<Usuario[]>('/api/usuarios'),

  crear: (payload: {
    nombre: string;
    dni: string;
    username: string;
    password?: string;
    rol: RolUsuario;
  }) =>
    apiRequest<Usuario>('/api/usuarios', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  resetPassword: (id: string) =>
    apiRequest<{ ok: boolean; message: string }>(`/api/usuarios/${id}/reset-password`, {
      method: 'PATCH',
    }),

  cambiarEstado: (id: string, activo: boolean) =>
    apiRequest<Usuario>(`/api/usuarios/${id}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ activo }),
    }),

  eliminar: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/usuarios/${id}`, {
      method: 'DELETE',
    }),
};
