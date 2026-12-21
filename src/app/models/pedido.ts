import { Producto } from './producto';

// Estados por los que pasa un pedido.
export type EstadoPedido = 'pendiente' | 'enviado' | 'entregado' | 'cancelado';

// Un producto dentro del carrito (solo vive en el navegador).
export interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

// Un producto dentro de un pedido ya guardado en MongoDB.
export interface ItemPedido {
  producto_id: number;
  nombre: string;
  categoria: string;
  precio: number;
  cantidad: number;
  subtotal: number;
}

export interface Pedido {
  id: number;
  usuario_id: number;
  cliente: string;
  email: string;
  items: ItemPedido[];
  total: number;
  estado: EstadoPedido;
  fecha: string;
}

export interface RespuestaPedidos {
  total: number;
  pedidos: Pedido[];
}
