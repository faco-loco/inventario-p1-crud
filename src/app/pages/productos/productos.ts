import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Producto } from '../../models/producto';
import { ProductosService } from '../../services/productos';
import { ProductoTarjeta } from '../../components/producto-tarjeta/producto-tarjeta';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [FormsModule, RouterLink, ProductoTarjeta],
  templateUrl: './productos.html'
})
export class Productos {
  private servicio = inject(ProductosService);
  private router = inject(Router);

  productos: Producto[] = [];
  filtro = '';
  categoriaFiltro = '';                              // Reto 2: '' significa todas
  orden: 'ninguno' | 'asc' | 'desc' = 'ninguno';     // Reto 5

  constructor() { this.recargar(); }

  recargar(): void {
    this.productos = this.servicio.listar();
    // Si ya no existe la categoría elegida, se vuelve a "Todas".
    if (!this.categorias.includes(this.categoriaFiltro)) this.categoriaFiltro = '';
  }

  // Reto 2: categorías sin repetir, ordenadas alfabéticamente.
  get categorias(): string[] {
    return [...new Set(this.productos.map(p => p.categoria))].sort();
  }

  // Filtrado por nombre y categoría, y luego orden por precio.
  get visibles(): Producto[] {
    const texto = this.filtro.toLowerCase().trim();
    const lista = this.productos.filter(p =>
      p.nombre.toLowerCase().includes(texto) &&
      (this.categoriaFiltro === '' || p.categoria === this.categoriaFiltro)
    );
    if (this.orden === 'asc') lista.sort((a, b) => a.precio - b.precio);
    if (this.orden === 'desc') lista.sort((a, b) => b.precio - a.precio);
    return lista;
  }

  get valorTotal(): number {
    return this.productos.reduce((a, p) => a + p.precio * p.stock, 0);
  }

  // Reto 3: cantidad de productos con stock menor a 5.
  get stockBajo(): number {
    return this.productos.filter(p => p.stock < 5).length;
  }

  // Reto 5: alterna entre ascendente y descendente.
  cambiarOrden(): void {
    this.orden = this.orden === 'asc' ? 'desc' : 'asc';
  }

  irEditar(id: number): void {
    this.router.navigate(['/productos/editar', id]);
  }

  eliminar(id: number): void {
    if (!confirm('¿Eliminar este producto?')) return;
    this.servicio.eliminar(id);
    this.recargar();
  }
}