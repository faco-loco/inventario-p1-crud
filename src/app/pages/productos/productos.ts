import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subject, forkJoin, switchMap, timer } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Producto } from '../../models/producto';
import { ProductosApi } from '../../services/productos-api';
import { ProductoTarjeta } from '../../components/producto-tarjeta/producto-tarjeta';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [FormsModule, RouterLink, ProductoTarjeta],
  templateUrl: './productos.html'
})
export class Productos {
  private api = inject(ProductosApi);
  private router = inject(Router);

  // Los datos que llegan de la API se guardan en signals:
  // así la pantalla se actualiza sola cuando llega la respuesta.
  productos = signal<Producto[]>([]);
  coincidencias = signal<Producto[]>([]);   // resultado de buscar por nombre
  valorInventario = signal(0);
  stockBajo = signal(0);
  errorApi = signal('');

  filtro = '';
  categoriaFiltro = '';                      // '' significa todas
  orden: 'ninguno' | 'asc' | 'desc' = 'ninguno';

  // Cada texto escrito en el buscador pasa por aquí.
  // switchMap descarta la búsqueda anterior si llega una nueva.
  private busqueda = new Subject<string>();

  constructor() {
    this.busqueda
      .pipe(
        switchMap(texto => this.api.buscar(texto)),
        takeUntilDestroyed()
      )
      .subscribe(r => this.coincidencias.set(r.productos));

    // Carga al entrar y se repite sola cada intervaloSyncMs.
    timer(0, environment.intervaloSyncMs)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.recargar());
  }

  // Pide a la API: la lista, el valor del inventario y el stock bajo.
  recargar(): void {
    forkJoin({
      lista: this.api.listar(),
      valor: this.api.valorInventario(),
      bajo: this.api.stockBajo()
    }).subscribe({
      next: ({ lista, valor, bajo }) => {
        this.productos.set(lista.productos);
        this.valorInventario.set(valor.valor_total);
        this.stockBajo.set(bajo.total);
        this.errorApi.set('');
        // Si ya no existe la categoría elegida, se vuelve a "Todas".
        if (!this.categorias.includes(this.categoriaFiltro)) this.categoriaFiltro = '';
        // Si hay texto en el buscador, se actualizan también las coincidencias.
        if (this.filtro.trim() !== '') this.busqueda.next(this.filtro);
      },
      error: () => this.errorApi.set(
        'No se pudo conectar con la API. ¿Está encendido el backend de FastAPI?'
      )
    });
  }

  cambiarFiltro(texto: string): void {
    this.filtro = texto;
    if (texto.trim() !== '') this.busqueda.next(texto);
  }

  // Categorías sin repetir, ordenadas alfabéticamente.
  get categorias(): string[] {
    return [...new Set(this.productos().map(p => p.categoria))].sort();
  }

  // Búsqueda (API) + filtro por categoría + orden por precio.
  get visibles(): Producto[] {
    const base = this.filtro.trim() === '' ? this.productos() : this.coincidencias();
    const lista = base.filter(p =>
      this.categoriaFiltro === '' || p.categoria === this.categoriaFiltro
    );
    if (this.orden === 'asc') lista.sort((a, b) => a.precio - b.precio);
    if (this.orden === 'desc') lista.sort((a, b) => b.precio - a.precio);
    return lista;
  }

  // Alterna entre ascendente y descendente.
  cambiarOrden(): void {
    this.orden = this.orden === 'asc' ? 'desc' : 'asc';
  }

  irEditar(id: number): void {
    this.router.navigate(['/productos/editar', id]);
  }

  eliminar(id: number): void {
    if (!confirm('¿Eliminar este producto?')) return;
    this.api.eliminar(id).subscribe({
      next: () => this.recargar(),
      error: () => this.errorApi.set('No se pudo eliminar el producto.')
    });
  }
}