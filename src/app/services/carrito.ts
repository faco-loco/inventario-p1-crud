// =====================================================
// SERVICIO: CARRITO
//
// El carrito vive en el navegador (no en la API) hasta
// que el cliente confirma el pedido. Se guarda en
// localStorage para no perderlo al recargar.
// =====================================================
import { Service, computed, effect, signal } from '@angular/core';
import { Producto } from '../models/producto';
import { ItemCarrito } from '../models/pedido';

const CLAVE = 'stocklab-carrito';

@Service()
export class CarritoService {
  readonly items = signal<ItemCarrito[]>(this.leer());

  // Cantidad total de unidades (para el numerito del ícono).
  readonly cantidad = computed(() =>
    this.items().reduce((suma, i) => suma + i.cantidad, 0)
  );

  // Precio total del carrito.
  readonly total = computed(() =>
    this.items().reduce((suma, i) => suma + i.producto.precio * i.cantidad, 0)
  );

  constructor() {
    // effect: cada vez que cambian los items, se guardan solos.
    effect(() => localStorage.setItem(CLAVE, JSON.stringify(this.items())));
  }

  cantidadDe(id: number): number {
    return this.items().find(i => i.producto.id === id)?.cantidad ?? 0;
  }

  // Devuelve false si ya no hay stock para agregar otra unidad.
  agregar(producto: Producto): boolean {
    const actual = this.cantidadDe(producto.id);
    if (actual >= producto.stock) return false;
    if (actual === 0) {
      this.items.update(lista => [...lista, { producto, cantidad: 1 }]);
    } else {
      this.cambiarCantidad(producto.id, 1);
    }
    return true;
  }

  // delta = +1 o -1. Si llega a 0, se quita.
  cambiarCantidad(id: number, delta: number): void {
    this.items.update(lista =>
      lista
        .map(i => i.producto.id !== id ? i : {
          ...i,
          cantidad: Math.min(i.cantidad + delta, i.producto.stock)
        })
        .filter(i => i.cantidad > 0)
    );
  }

  quitar(id: number): void {
    this.items.update(lista => lista.filter(i => i.producto.id !== id));
  }

  vaciar(): void {
    this.items.set([]);
  }

  private leer(): ItemCarrito[] {
    try {
      return JSON.parse(localStorage.getItem(CLAVE) ?? '[]');
    } catch {
      return [];
    }
  }
}
