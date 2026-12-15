import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Producto } from '../../models/producto';
import { ProductosApi } from '../../services/productos-api';

@Component({
  selector: 'app-producto-detalle',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="page-head">
      <div>
        <h2>Detalle del producto</h2>
        <p class="sub">Información completa registrada en el inventario.</p>
      </div>
      <a routerLink="/productos" class="btn btn-ghost">← Volver</a>
    </div>

    @if (cargando()) {
      <div class="vacio">Cargando...</div>
    } @else {
      @if (producto(); as p) {
        <div class="panel detalle">
          <div [class]="'prod-top ' + claseCategoria(p)">{{ icono(p) }}</div>
          <div>
            <h2>{{ p.nombre }}</h2>
            <p class="sub">{{ p.categoria }}</p>
            <div class="fila"><span>Código</span><b>#{{ p.id }}</b></div>
            <div class="fila"><span>Precio</span><b>\${{ p.precio.toFixed(2) }}</b></div>
            <div class="fila"><span>Stock</span><b>{{ p.stock }} unidades</b></div>
            <div class="form-acciones">
              <a [routerLink]="['/productos/editar', p.id]" class="btn btn-edit">Editar</a>
            </div>
          </div>
        </div>
      } @else {
        <div class="vacio">Producto no encontrado.</div>
      }
    }
  `
})
export class ProductoDetalle {
  private ruta = inject(ActivatedRoute);
  private api = inject(ProductosApi);

  id = Number(this.ruta.snapshot.paramMap.get('id'));
  producto = signal<Producto | undefined>(undefined);
  cargando = signal(true);

  constructor() {
    // GET /productos/{id}. Si la API responde 404, no hay producto.
    this.api.obtener(this.id).subscribe({
      next: p => { this.producto.set(p); this.cargando.set(false); },
      error: () => this.cargando.set(false)
    });
  }

  // Categoría en minúsculas y sin tildes.
  private clave(p: Producto): string {
    return p.categoria.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  icono(p: Producto): string {
    switch (this.clave(p)) {
      case 'computadoras': return '💻';
      case 'perifericos': return '🖱️';
      case 'redes': return '📡';
      default: return '📦';
    }
  }

  claseCategoria(p: Producto): string {
    return ['computadoras', 'perifericos', 'redes'].includes(this.clave(p))
      ? 'cat-' + this.clave(p)
      : 'cat-otro';
  }
}
