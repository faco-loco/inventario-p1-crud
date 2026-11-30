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

  constructor() { this.recargar(); }

  recargar(): void { this.productos = this.servicio.listar(); }

  // Filtrado con arreglos y condicionales.
  get visibles(): Producto[] {
    const texto = this.filtro.toLowerCase().trim();
    return this.productos.filter(p =>
      p.nombre.toLowerCase().includes(texto)
    );
  }

  get valorTotal(): number {
    return this.productos.reduce((a, p) => a + p.precio * p.stock, 0);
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