import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Producto } from '../../models/producto';

@Component({
  selector: 'app-producto-tarjeta',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './producto-tarjeta.html'
})
export class ProductoTarjeta {
  // @Input recibe datos del componente padre.
  @Input({ required: true }) producto!: Producto;

  // @Output envía eventos al componente padre.
  @Output() editar = new EventEmitter<number>();
  @Output() borrar = new EventEmitter<number>();

  // Categoría en minúsculas y sin tildes (para elegir ícono y color).
  private get clave(): string {
    return this.producto.categoria
      .trim().toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  // Ícono según la categoría del producto.
  get icono(): string {
    switch (this.clave) {
      case 'computadoras': return '💻';
      case 'perifericos': return '🖱️';
      case 'redes': return '📡';
      default: return '📦';
    }
  }

  // Clase de color según la categoría.
  get claseCategoria(): string {
    return ['computadoras', 'perifericos', 'redes'].includes(this.clave)
      ? 'cat-' + this.clave
      : 'cat-otro';
  }
}
