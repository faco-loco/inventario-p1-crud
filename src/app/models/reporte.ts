import { Producto } from './producto';
import { EstadoPedido } from './pedido';

// Lo que devuelve GET /reportes (solo admin).
export interface Reporte {
  total_ventas: number;
  total_pedidos: number;
  ticket_promedio: number;
  total_clientes: number;
  total_productos: number;
  valor_inventario: number;
  pedidos_por_estado: Record<EstadoPedido, number>;
  top_productos: { nombre: string; cantidad: number; total: number }[];
  ventas_por_categoria: { categoria: string; total: number }[];
  ventas_7_dias: { fecha: string; total: number }[];
  stock_bajo: Producto[];
}
