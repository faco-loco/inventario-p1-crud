// Un modelo describe la forma de cada producto.
export interface Producto {
  id: number;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
}

// Al crear no se envía id: lo genera el servicio.
export type ProductoEntrada = Omit<Producto, 'id'>;