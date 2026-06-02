
export interface Categoria {
  id?: number;
  nombre: string;
  descripcion?: string;
  activo?: boolean;
}

export interface ProductoRequest {
  codigoSku: string;
  nombre: string;
  descripcion?: string;
  precio: number;
  categoriaId?: number;
}

export interface ProductoResponse {
  id: number;
  codigoSku: string;
  nombre: string;
  descripcion?: string;
  precio: number;
  categoriaId?: number;
  categoriaNombre?: string;
  activo: boolean;
}


export interface ClienteRequest {
  nombre: string;
  apellido: string;
  email?: string;
  telefono?: string;
  direccion?: string;
  rucDni: string;
}

export interface ClienteResponse {
  id: number;
  nombre: string;
  apellido: string;
  email?: string;
  telefono?: string;
  direccion?: string;
  rucDni: string;
  activo: boolean;
}


export interface StockResponse {
  id: number;
  productoId: number;
  cantidadDisponible: number;
  cantidadReservada: number;
  stockMinimo: number;
  ubicacionAlmacen?: string;
  stockBajo: boolean;
}

export interface StockInicializarRequest {
  productoId: number;
  cantidadInicial: number;
  stockMinimo?: number;
  ubicacionAlmacen?: string;
}

export interface StockRequest {
  productoId: number;
  cantidad: number;
  motivo?: string;
}

export interface MovimientoStock {
  id: number;
  productoId: number;
  tipoMovimiento: string;
  cantidad: number;
  motivo?: string;
  fecha: string;
}


export interface DetallePedidoRequest {
  productoId: number;
  cantidad: number;
}

export interface PedidoRequest {
  clienteId: number;
  observaciones?: string;
  detalles: DetallePedidoRequest[];
}

export interface DetallePedidoResponse {
  id: number;
  productoId: number;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface PedidoResponse {
  id: number;
  numeroPedido: string;
  clienteId: number;
  clienteNombre: string;
  estado: string;
  fechaPedido: string;
  total: number;
  observaciones?: string;
  detalles: DetallePedidoResponse[];
}

export interface CambioEstadoRequest {
  nuevoEstado: string;
}


export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  nombre: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  nombre: string;
  email: string;
  rol: string;
}

