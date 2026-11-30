import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Producto } from '../../models/producto';
import { ProductosService } from '../../services/productos';

@Component({
  selector: 'app-estadisticas',
  standalone: true,
  imports: [RouterLink],
  template: `
    <h2>Estadísticas de precios</h2>
    @if (productos.length === 0) {
      <p>No hay productos para calcular.</p>
    } @else {
      <p>Cantidad de productos: {{ productos.length }}</p>
      <p>Precio promedio: \${{ promedio.toFixed(2) }}</p>
      <p>Precio máximo: \${{ maximo.precio }} ({{ maximo.nombre }})</p>
    }
    <a routerLink="/productos">Volver</a>
  `
})
export class Estadisticas {
  private servicio = inject(ProductosService);
  productos: Producto[] = this.servicio.listar();

  // Suma de todos los precios dividida entre la cantidad de productos.
  get promedio(): number {
    return this.productos.reduce((a, p) => a + p.precio, 0) / this.productos.length;
  }

  // Producto con el precio más alto.
  get maximo(): Producto {
    return this.productos.reduce((m, p) => (p.precio > m.precio ? p : m));
  }
}