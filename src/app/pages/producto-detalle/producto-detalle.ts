import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Producto } from '../../models/producto';
import { ProductosApi } from '../../services/productos-api';
import { AuthService } from '../../services/auth';
import { CarritoService } from '../../services/carrito';
import { UiService } from '../../services/ui';
import { claseCategoria, iconoProducto } from '../../utils/categorias';

@Component({
  selector: 'app-producto-detalle',
  standalone: true,
  imports: [RouterLink],
  template: `
    <a routerLink="/productos" class="volver">← Volver al catálogo</a>

    @if (cargando()) {
      <p class="vacio">Cargando…</p>
    } @else {
      @if (producto(); as p) {
        <article class="ficha">
          <div class="ficha-vitrina" [class]="clase(p.categoria)">
            <span>{{ icono(p.nombre, p.categoria) }}</span>
          </div>
          <div class="ficha-texto">
            <p class="sobretitulo">{{ p.categoria }} · N.º {{ p.id }}</p>
            <h1>{{ p.nombre }}</h1>
            <p class="ficha-precio">\${{ p.precio.toFixed(2) }}</p>
            <dl class="ficha-datos">
              <div><dt>Stock</dt><dd>{{ p.stock }} unidades</dd></div>
              <div><dt>En tu carrito</dt><dd>{{ carrito.cantidadDe(p.id) }}</dd></div>
            </dl>
            <button type="button" class="btn btn-vino"
                    [disabled]="p.stock === 0 || carrito.cantidadDe(p.id) >= p.stock"
                    (click)="agregar(p)">
              {{ p.stock === 0 ? 'Agotado' : 'Agregar al carrito' }}
            </button>
          </div>
        </article>
      } @else {
        <p class="vacio">Producto no encontrado.</p>
      }
    }
  `
})
export class ProductoDetalle {
  private ruta = inject(ActivatedRoute);
  private api = inject(ProductosApi);
  private auth = inject(AuthService);
  private ui = inject(UiService);
  carrito = inject(CarritoService);

  id = Number(this.ruta.snapshot.paramMap.get('id'));
  producto = signal<Producto | undefined>(undefined);
  cargando = signal(true);

  icono = iconoProducto;
  clase = claseCategoria;

  constructor() {
    // GET /productos/{id}. Si la API responde 404, no hay producto.
    this.api.obtener(this.id).subscribe({
      next: p => { this.producto.set(p); this.cargando.set(false); },
      error: () => this.cargando.set(false)
    });
  }

  agregar(p: Producto): void {
    if (!this.auth.logueado()) {
      this.ui.abrir('login');
      this.ui.aviso('Inicia sesión para usar el carrito.', 'error');
      return;
    }
    if (this.carrito.agregar(p)) this.ui.aviso(p.nombre + ' agregado al carrito.');
  }
}
