export type RolUsuario = 'ADMIN' | 'VENDEDOR';
export type MetodoPago = 'YAPE_PLIN' | 'ALMACEN' | 'PAGADO_LUIS';

export interface Usuario {
  id: string;
  nombre: string;
  dni: string;
  username: string;
  rol: RolUsuario;
  activo?: boolean;
}

export interface ItemPedido {
  id?: string;
  descripcion: string;
  cantidad: number;
  precio_unitario: number;
  subtotal?: number;
}

export interface Pedido {
  id: string;
  codigo: string;
  cliente_nombre: string;
  cliente_telefono?: string | null;
  direccion_entrega?: string | null;
  nota_pedido?: string | null;
  total_pedido: number;
  total_abonado: number;
  saldo_pendiente: number;
  estado_pago: 'DEBE' | 'PAGADO';
  estado_entrega: 'PENDIENTE' | 'ENTREGADO' | 'ANULADO';
  foto_evidencia_url?: string | null;
  comentario_entrega?: string | null;
  entregado_por_nombre?: string | null;
  entregado_por_dni?: string | null;
  fecha_creacion?: string;
  fecha_entrega?: string | null;
  registrado_por?: string;
  items: ItemPedido[];
}

export interface Proforma {
  id: string;
  numero: string;
  cliente_nombre: string;
  cliente_telefono?: string | null;
  total: number;
  fecha_creacion: string;
  elaborada_por?: string;
  items: ItemPedido[];
}

export interface Deudor {
  id: string;
  nombre: string;
  telefono?: string | null;
  direccion?: string | null;
  total_deuda: number;
  pedidos_pendientes: number;
  dias_deuda: number;
}

export interface ClienteResumen {
  id: string;
  nombre: string;
  telefono?: string | null;
  direccion?: string | null;
  total_pedidos: number;
  total_comprado: number;
  total_deuda: number;
}

export interface ClientePedidoDetalle {
  id: string;
  codigo: string;
  total_pedido: number;
  total_abonado: number;
  saldo_pendiente: number;
  estado_pago: string;
  estado_entrega: string;
  fecha_formateada: string;
  entregado_por_nombre?: string | null;
  comentario_entrega?: string | null;
  metodos_pago?: string;
  items: ItemPedido[];
}

export interface ClienteAbonoDetalle {
  id: string;
  pedido_codigo: string;
  monto: number;
  metodo_pago: string;
  referencia?: string | null;
  cobrado_por: string;
  fecha_formateada: string;
}

export interface ClienteEstadoCuenta {
  cliente: ClienteResumen;
  resumen: {
    cantidad_pedidos: number;
    total_comprado: number;
    total_abonado: number;
    deuda_actual: number;
  };
  pedidos: ClientePedidoDetalle[];
  abonos: ClienteAbonoDetalle[];
}

export interface ResumenCajaHoy {
  efectivo_hoy: number;
  yape_hoy: number;
  total_deuda_calle: number;
  yape_plin_hoy: number;
  yape_plin_count: number;
  almacen_hoy: number;
  almacen_count: number;
  pagado_luis_hoy: number;
  pagado_luis_count: number;
}

export interface PagoDetalleItem {
  id: string;
  pedido_codigo: string;
  cliente_nombre: string;
  monto: number;
  metodo_pago: string;
  referencia?: string | null;
  cobrado_por: string;
  fecha_formateada: string;
}

export interface PagosDetalleResponse {
  metodo: string;
  desde: string;
  hasta: string;
  total: number;
  cantidad: number;
  pagos: PagoDetalleItem[];
}

export interface ReporteVentas {
  desde: string;
  hasta: string;
  resumen: {
    cantidad_pedidos: number;
    total_vendido: number;
    total_cobrado: number;
    total_por_cobrar: number;
  };
  por_metodo: {
    yape_plin_total: number;
    yape_plin_count: number;
    almacen_total: number;
    almacen_count: number;
    pagado_luis_total: number;
    pagado_luis_count: number;
  };
  por_dia: Array<{
    fecha: string;
    cantidad_pedidos: number;
    total_vendido: number;
    total_cobrado: number;
    total_por_cobrar: number;
    yape_plin: number;
    almacen: number;
    pagado_luis: number;
  }>;
  pedidos: Array<{
    id: string;
    codigo: string;
    cliente_nombre: string;
    total_pedido: number;
    total_abonado: number;
    saldo_pendiente: number;
    estado_pago: string;
    estado_entrega: string;
    fecha_formateada: string;
  }>;
}

export interface CementoStock {
  id: string;
  nombre: string;
  stock_actual: number;
  actualizado_en: string;
}

export interface CementoMovimiento {
  id: string;
  cemento_id: string;
  cemento_nombre: string;
  tipo: 'ENTRADA' | 'SALIDA';
  cantidad: number;
  observacion?: string | null;
  stock_resultante: number;
  usuario_nombre: string;
  fecha_formateada: string;
}

export interface CementosResponse {
  stock: CementoStock[];
  movimientos: CementoMovimiento[];
  resumen_dia: Array<{
    cemento_nombre: string;
    total_entradas: number;
    total_salidas: number;
  }>;
}

export interface CatalogoItem {
  id: string;
  nombre: string;
  categoria: string;
}
