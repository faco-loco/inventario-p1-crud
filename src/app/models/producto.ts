// Un modelo describe la forma de cada producto.
export interface Producto {
  id: number;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
}

// Al crear no se envía id: lo genera la API.
export type ProductoNuevo = Omit<Producto, 'id'>;

// ----- Respuestas que devuelve la API de FastAPI -----
export interface RespuestaLista {
  total: number;
  productos: Producto[];
}

export interface RespuestaBusqueda {
  total: number;
  productos: Producto[];
}

export interface RespuestaStockBajo {
  total: number;
  productos: Producto[];
}

export interface RespuestaValor {
  valor_total: number;
}

export interface RespuestaOperacion {
  mensaje: string;
  producto?: Producto | null;
}