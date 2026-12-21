// =====================================================
// CATÁLOGO DE PRODUCTOS (tienda)
// Ver productos es público. Para agregar al carrito
// hay que iniciar sesión (si no, se abre el modal).
// =====================================================
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Subject, switchMap, timer } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Producto } from '../../models/producto';
import { ProductosApi } from '../../services/productos-api';
import { AuthService } from '../../services/auth';
import { CarritoService } from '../../services/carrito';
import { UiService } from '../../services/ui';
import { ProductoTarjeta } from '../../components/producto-tarjeta/producto-tarjeta';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [FormsModule, ProductoTarjeta],
  templateUrl: './productos.html'
})
export class Productos {
  private api = inject(ProductosApi);
  private auth = inject(AuthService);
  private ui = inject(UiService);
  carrito = inject(CarritoService);

  productos = signal<Producto[]>([]);
  coincidencias = signal<Producto[]>([]);   // resultado de buscar por nombre
  errorApi = signal('');
  cargando = signal(true);

  filtro = '';
  categoriaFiltro = '';                      // '' = todas
  orden: 'ninguno' | 'asc' | 'desc' = 'ninguno';

  // switchMap descarta la búsqueda anterior si llega una nueva.
  private busqueda = new Subject<string>();

  constructor() {
    this.busqueda
      .pipe(switchMap(texto => this.api.buscar(texto)), takeUntilDestroyed())
      .subscribe(r => this.coincidencias.set(r.productos));

    // Carga al entrar y se repite cada intervaloSyncMs (environment).
    timer(0, environment.intervaloSyncMs)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.recargar());
  }

  recargar(): void {
    this.api.listar().subscribe({
      next: r => {
        this.productos.set(r.productos);
        this.errorApi.set('');
        this.cargando.set(false);
        if (this.filtro.trim() !== '') this.busqueda.next(this.filtro);
      },
      error: () => {
        this.cargando.set(false);
        this.errorApi.set('No se pudo conectar con la API. ¿Está encendido el backend de FastAPI?');
      }
    });
  }

  cambiarFiltro(texto: string): void {
    this.filtro = texto;
    if (texto.trim() !== '') this.busqueda.next(texto);
  }

  get categorias(): string[] {
    return [...new Set(this.productos().map(p => p.categoria))].sort();
  }

  get visibles(): Producto[] {
    const base = this.filtro.trim() === '' ? this.productos() : this.coincidencias();
    const lista = base.filter(p => this.categoriaFiltro === '' || p.categoria === this.categoriaFiltro);
    if (this.orden === 'asc') lista.sort((a, b) => a.precio - b.precio);
    if (this.orden === 'desc') lista.sort((a, b) => b.precio - a.precio);
    return lista;
  }

  cambiarOrden(): void {
    this.orden = this.orden === 'asc' ? 'desc' : 'asc';
  }

  // Lo dispara el @Output "agregar" de la tarjeta (componente hijo).
  agregarAlCarrito(producto: Producto): void {
    if (!this.auth.logueado()) {
      this.ui.abrir('login');
      this.ui.aviso('Inicia sesión para usar el carrito.', 'error');
      return;
    }
    if (this.carrito.agregar(producto)) {
      this.ui.aviso(producto.nombre + ' agregado al carrito.');
    } else {
      this.ui.aviso('No hay más stock de ' + producto.nombre + '.', 'error');
    }
  }
}
