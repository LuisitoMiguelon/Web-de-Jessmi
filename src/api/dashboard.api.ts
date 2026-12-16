import { apiRequest } from './httpClient';
import type {
  CatalogoItem,
  PagosDetalleResponse,
  ReporteVentas,
  ResumenCajaHoy,
} from '../types';

export const dashboardApi = {
  resumenHoy: () => apiRequest<ResumenCajaHoy>('/api/dashboard/resumen'),

  reportes: (desde: string, hasta: string) =>
    apiRequest<ReporteVentas>(
      `/api/dashboard/reportes?desde=${encodeURIComponent(desde)}&hasta=${encodeURIComponent(hasta)}`
    ),

  pagosDetalle: (metodo: string, desde: string, hasta: string) =>
    apiRequest<PagosDetalleResponse>(
      `/api/dashboard/pagos-detalle?metodo=${encodeURIComponent(metodo)}&desde=${encodeURIComponent(desde)}&hasta=${encodeURIComponent(hasta)}`
    ),

  catalogo: (q = '') =>
    apiRequest<CatalogoItem[]>(`/api/dashboard/catalogo${q ? `?q=${encodeURIComponent(q)}` : ''}`),
};
