import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Producto } from '../../models/producto';
import { claseCategoria, iconoProducto } from '../../utils/categorias';

// Tarjeta de un producto en la tienda (componente HIJO).
@Component({
  selector: 'app-producto-tarjeta',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './producto-tarjeta.html'
})
export class ProductoTarjeta {
  // @Input: datos que manda el componente padre.
  @Input({ required: true }) producto!: Producto;
  @Input() enCarrito = 0;          // cuántas unidades ya tiene el carrito

  // @Output: el hijo AVISA al padre que se hizo clic en "Agregar".
  @Output() agregar = new EventEmitter<Producto>();

  get icono(): string {
    return iconoProducto(this.producto.nombre, this.producto.categoria);
  }

  get claseCategoria(): string {
    return claseCategoria(this.producto.categoria);
  }

  get agotado(): boolean {
    return this.producto.stock === 0;
  }
}
