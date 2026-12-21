// =====================================================
// ADMIN · REPORTES (punto extra)
// Gráficos hechos solo con HTML y CSS (sin librerías):
// - barras: el alto/ancho es un % calculado aquí.
// - dona: CSS conic-gradient con los porcentajes.
// =====================================================
import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Reporte } from '../../../models/reporte';
import { EstadoPedido } from '../../../models/pedido';
import { ReportesApi } from '../../../services/reportes-api';

const COLORES = ['#7a1430', '#c9a35b', '#d96b86', '#3d1a24', '#a77b8a', '#e7c9a0'];

@Component({
  selector: 'app-admin-reportes',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './admin-reportes.html'
})
export class AdminReportes {
  private api = inject(ReportesApi);

  reporte = signal<Reporte | null>(null);
  hoy = new Date();
  estados: EstadoPedido[] = ['pendiente', 'enviado', 'entregado', 'cancelado'];
  colores = COLORES;

  // Valor más alto de la semana, para que la barra mayor mida 100%.
  maxDia = computed(() => Math.max(1, ...(this.reporte()?.ventas_7_dias.map(d => d.total) ?? [1])));
  maxTop = computed(() => Math.max(1, ...(this.reporte()?.top_productos.map(t => t.cantidad) ?? [1])));

  // Dona de ventas por categoría con conic-gradient.
  dona = computed(() => {
    const cats = this.reporte()?.ventas_por_categoria ?? [];
    const total = cats.reduce((s, c) => s + c.total, 0);
    if (total === 0) return 'conic-gradient(#eadfe2 0 100%)';
    let acumulado = 0;
    const partes = cats.map((c, i) => {
      const desde = acumulado;
      acumulado += (c.total / total) * 100;
      return `${COLORES[i % COLORES.length]} ${desde}% ${acumulado}%`;
    });
    return `conic-gradient(${partes.join(', ')})`;
  });

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.api.obtener().subscribe(r => this.reporte.set(r));
  }

  porcentajeCategoria(total: number): number {
    const suma = this.reporte()?.ventas_por_categoria.reduce((s, c) => s + c.total, 0) ?? 0;
    return suma ? Math.round((total / suma) * 100) : 0;
  }

  imprimir(): void {
    window.print();
  }
}
