import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Producto } from '../../models/producto';
import { ProductosApi } from '../../services/productos-api';

@Component({
  selector: 'app-estadisticas',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="page-head">
      <div>
        <h2>Estadísticas de precios</h2>
        <p class="sub">Resumen calculado con los datos guardados en MongoDB.</p>
      </div>
      <a routerLink="/productos" class="btn btn-ghost">← Volver</a>
    </div>

    @if (cargando()) {
      <div class="vacio">Cargando...</div>
    } @else if (productos().length === 0) {
      <div class="vacio">No hay productos para calcular.</div>
    } @else {
      <section class="stats">
        <div class="stat">
          <div class="stat-icon azul">📦</div>
          <div><small>Cantidad de productos</small><strong>{{ productos().length }}</strong></div>
        </div>
        <div class="stat">
          <div class="stat-icon verde">📈</div>
          <div><small>Precio promedio</small><strong>\${{ promedio.toFixed(2) }}</strong></div>
        </div>
        <div class="stat">
          <div class="stat-icon ambar">🏆</div>
          <div>
            <small>Precio máximo</small>
            <strong>\${{ maximo.precio }}</strong>
            <em>{{ maximo.nombre }}</em>
          </div>
        </div>
      </section>
    }
  `
})
export class Estadisticas {
  private api = inject(ProductosApi);
  productos = signal<Producto[]>([]);
  cargando = signal(true);

  constructor() {
    this.api.listar().subscribe({
      next: r => { this.productos.set(r.productos); this.cargando.set(false); },
      error: () => this.cargando.set(false)
    });
  }

  // Suma de todos los precios dividida entre la cantidad de productos.
  get promedio(): number {
    return this.productos().reduce((a, p) => a + p.precio, 0) / this.productos().length;
  }

  // Producto con el precio más alto.
  get maximo(): Producto {
    return this.productos().reduce((m, p) => (p.precio > m.precio ? p : m));
  }
}
