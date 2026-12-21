// =====================================================
// ADMIN · PEDIDOS
// Todos los pedidos, filtro por estado, cambio de estado
// y detalle en un modal.
// =====================================================
import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EstadoPedido, Pedido } from '../../../models/pedido';
import { PedidosApi } from '../../../services/pedidos-api';
import { UiService } from '../../../services/ui';
import { Modal } from '../../../components/modal/modal';
import { iconoProducto } from '../../../utils/categorias';

@Component({
  selector: 'app-admin-pedidos',
  standalone: true,
  imports: [DatePipe, FormsModule, Modal],
  template: `
    <div class="cabeza-pagina">
      <div>
        <p class="sobretitulo">Ventas</p>
        <h1>Pedidos</h1>
      </div>
    </div>

    <div class="categorias-chips">
      <button type="button" class="chip" [class.chip-activo]="filtro() === ''" (click)="filtro.set('')">
        Todos <span class="contador">{{ pedidos().length }}</span>
      </button>
      @for (e of estados; track e) {
        <button type="button" class="chip" [class.chip-activo]="filtro() === e" (click)="filtro.set(e)">
          {{ e }} <span class="contador">{{ contar(e) }}</span>
        </button>
      }
    </div>

    <div class="tabla-caja">
      <table class="tabla">
        <thead>
          <tr><th>Pedido</th><th>Cliente</th><th>Fecha</th><th>Productos</th><th>Total</th><th>Estado</th><th></th></tr>
        </thead>
        <tbody>
          @for (p of filtrados(); track p.id) {
            <tr>
              <td><b>#{{ p.id }}</b></td>
              <td>{{ p.cliente }}<br><small class="tenue">{{ p.email }}</small></td>
              <td>{{ p.fecha | date: 'dd/MM/yyyy HH:mm' }}</td>
              <td>{{ unidades(p) }} u.</td>
              <td><b>\${{ p.total.toFixed(2) }}</b></td>
              <td>
                <select class="selector estado-{{ p.estado }}" [ngModel]="p.estado" (ngModelChange)="cambiar(p, $event)">
                  @for (e of estados; track e) { <option [value]="e">{{ e }}</option> }
                </select>
              </td>
              <td class="derecha"><button type="button" class="btn-mini" (click)="detalle.set(p)">Ver</button></td>
            </tr>
          } @empty {
            <tr><td colspan="7" class="vacio">No hay pedidos {{ filtro() ? 'en estado ' + filtro() : 'todavía' }}.</td></tr>
          }
        </tbody>
      </table>
    </div>

    <!-- Modal con el detalle del pedido -->
    <app-modal [abierto]="detalle() !== null" etiqueta="Detalle" [titulo]="'Pedido #' + (detalle()?.id ?? '')" (cerrar)="detalle.set(null)">
      @if (detalle(); as p) {
        <p class="tenue">{{ p.cliente }} · {{ p.email }}<br>{{ p.fecha | date: 'dd/MM/yyyy HH:mm' }}</p>
        <ul class="pedido-items">
          @for (i of p.items; track i.producto_id) {
            <li>
              <span>{{ icono(i.nombre, i.categoria) }} {{ i.nombre }} × {{ i.cantidad }} <small class="tenue">(\${{ i.precio }} c/u)</small></span>
              <b>\${{ i.subtotal.toFixed(2) }}</b>
            </li>
          }
        </ul>
        <div class="resumen"><span>Total</span><strong>\${{ p.total.toFixed(2) }}</strong></div>
        <p>Estado: <span class="estado estado-{{ p.estado }}">{{ p.estado }}</span></p>
      }
    </app-modal>
  `
})
export class AdminPedidos {
  private api = inject(PedidosApi);
  private ui = inject(UiService);

  estados: EstadoPedido[] = ['pendiente', 'enviado', 'entregado', 'cancelado'];
  pedidos = signal<Pedido[]>([]);
  filtro = signal<EstadoPedido | ''>('');
  detalle = signal<Pedido | null>(null);
  icono = iconoProducto;

  filtrados = computed(() =>
    this.pedidos().filter(p => this.filtro() === '' || p.estado === this.filtro()));

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.api.todos().subscribe(r => this.pedidos.set(r.pedidos));
  }

  contar(estado: EstadoPedido): number {
    return this.pedidos().filter(p => p.estado === estado).length;
  }

  unidades(p: Pedido): number {
    return p.items.reduce((s, i) => s + i.cantidad, 0);
  }

  cambiar(p: Pedido, estado: EstadoPedido): void {
    this.api.cambiarEstado(p.id, estado).subscribe({
      next: r => { this.ui.aviso(r.mensaje); this.cargar(); },
      error: () => { this.ui.aviso('No se pudo cambiar el estado.', 'error'); this.cargar(); }
    });
  }
}
