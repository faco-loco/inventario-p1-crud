// =====================================================
// MODAL DEL CARRITO (con pestaña "Mis pedidos")
//
// Pestaña Carrito: productos elegidos, cantidades y total.
//   "Confirmar pedido" -> POST /pedidos
// Pestaña Mis pedidos: Pedido 1, 2, 3... del cliente.
//   -> GET /pedidos/mios
// =====================================================
import { Component, effect, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Modal } from '../modal/modal';
import { AuthService } from '../../services/auth';
import { CarritoService } from '../../services/carrito';
import { PedidosApi } from '../../services/pedidos-api';
import { ProductosApi } from '../../services/productos-api';
import { UiService } from '../../services/ui';
import { Pedido } from '../../models/pedido';
import { iconoProducto } from '../../utils/categorias';

@Component({
  selector: 'app-carrito-modal',
  standalone: true,
  imports: [Modal, DatePipe],
  template: `
    <app-modal
      [abierto]="ui.modal() === 'carrito'"
      [lateral]="true"
      etiqueta="Tu bolsa"
      [titulo]="ui.pestanaCarrito() === 'carrito' ? 'Carrito' : 'Mis pedidos'"
      (cerrar)="ui.cerrar()">

      <!-- Pestañas -->
      <div class="pestanas">
        <button type="button" [class.activa]="ui.pestanaCarrito() === 'carrito'" (click)="ui.pestanaCarrito.set('carrito')">
          🛒 Carrito <span class="contador">{{ carrito.cantidad() }}</span>
        </button>
        <button type="button" [class.activa]="ui.pestanaCarrito() === 'pedidos'" (click)="ui.pestanaCarrito.set('pedidos')">
          📦 Mis pedidos
        </button>
      </div>

      <!-- ===== PESTAÑA CARRITO ===== -->
      @if (ui.pestanaCarrito() === 'carrito') {
        @if (carrito.items().length === 0) {
          <div class="vacio-mini">
            <span>🛒</span>
            <p>Tu carrito está vacío.</p>
            <small>Agrega productos desde el catálogo.</small>
          </div>
        } @else {
          <ul class="lineas">
            @for (item of carrito.items(); track item.producto.id) {
              <li class="linea">
                <span class="linea-icono">{{ icono(item.producto.nombre, item.producto.categoria) }}</span>
                <div class="linea-info">
                  <b>{{ item.producto.nombre }}</b>
                  <small>\${{ item.producto.precio.toFixed(2) }} c/u</small>
                </div>
                <div class="cantidad">
                  <button type="button" (click)="carrito.cambiarCantidad(item.producto.id, -1)" aria-label="Quitar uno">−</button>
                  <span>{{ item.cantidad }}</span>
                  <button type="button" (click)="carrito.cambiarCantidad(item.producto.id, 1)"
                          [disabled]="item.cantidad >= item.producto.stock" aria-label="Agregar uno">+</button>
                </div>
                <b class="linea-subtotal">\${{ (item.producto.precio * item.cantidad).toFixed(2) }}</b>
                <button type="button" class="linea-quitar" (click)="carrito.quitar(item.producto.id)" aria-label="Quitar">✕</button>
              </li>
            }
          </ul>

          @if (error()) { <p class="alerta-caja">{{ error() }}</p> }

          <div class="resumen">
            <span>Total</span>
            <strong>\${{ carrito.total().toFixed(2) }}</strong>
          </div>
          <button type="button" class="btn btn-vino btn-bloque" [disabled]="enviando()" (click)="confirmar()">
            {{ enviando() ? 'Enviando…' : auth.logueado() ? 'Confirmar pedido' : 'Inicia sesión para comprar' }}
          </button>
          <button type="button" class="btn btn-suave btn-bloque" (click)="carrito.vaciar()">Vaciar carrito</button>
        }
      }

      <!-- ===== PESTAÑA MIS PEDIDOS ===== -->
      @if (ui.pestanaCarrito() === 'pedidos') {
        @if (!auth.logueado()) {
          <div class="vacio-mini">
            <span>🔒</span>
            <p>Inicia sesión para ver tus pedidos.</p>
            <button type="button" class="btn btn-vino" (click)="ui.abrir('login')">Iniciar sesión</button>
          </div>
        } @else if (cargando()) {
          <p class="vacio-mini">Cargando…</p>
        } @else if (pedidos().length === 0) {
          <div class="vacio-mini">
            <span>📦</span>
            <p>Todavía no tienes pedidos.</p>
          </div>
        } @else {
          <ol class="pedidos-lista">
            @for (pedido of pedidos(); track pedido.id) {
              <li class="pedido" [class.abierto]="abierto() === pedido.id">
                <button type="button" class="pedido-cabecera" (click)="alternar(pedido.id)">
                  <span class="pedido-numero">{{ pedido.id }}</span>
                  <span class="pedido-datos">
                    <b>Pedido #{{ pedido.id }}</b>
                    <small>{{ pedido.fecha | date: 'dd/MM/yyyy HH:mm' }} · {{ pedido.items.length }} producto(s)</small>
                  </span>
                  <span class="estado estado-{{ pedido.estado }}">{{ pedido.estado }}</span>
                  <b>\${{ pedido.total.toFixed(2) }}</b>
                </button>
                @if (abierto() === pedido.id) {
                  <ul class="pedido-items">
                    @for (item of pedido.items; track item.producto_id) {
                      <li>
                        <span>{{ icono(item.nombre, item.categoria) }} {{ item.nombre }} × {{ item.cantidad }}</span>
                        <b>\${{ item.subtotal.toFixed(2) }}</b>
                      </li>
                    }
                  </ul>
                }
              </li>
            }
          </ol>
        }
      }
    </app-modal>
  `
})
export class CarritoModal {
  ui = inject(UiService);
  auth = inject(AuthService);
  carrito = inject(CarritoService);
  private pedidosApi = inject(PedidosApi);
  private productosApi = inject(ProductosApi);

  pedidos = signal<Pedido[]>([]);
  cargando = signal(false);
  enviando = signal(false);
  error = signal('');
  abierto = signal<number | null>(null);

  icono = iconoProducto;

  constructor() {
    // Cada vez que se abre la pestaña "Mis pedidos", se piden a la API.
    effect(() => {
      if (this.ui.modal() === 'carrito' && this.ui.pestanaCarrito() === 'pedidos' && this.auth.logueado()) {
        this.cargarPedidos();
      }
    });
    effect(() => { if (this.ui.modal() === 'carrito') this.error.set(''); });
  }

  cargarPedidos(): void {
    this.cargando.set(true);
    this.pedidosApi.mios().subscribe({
      next: r => {
        this.pedidos.set(r.pedidos);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false)
    });
  }

  alternar(id: number): void {
    this.abierto.set(this.abierto() === id ? null : id);
  }

  confirmar(): void {
    // Sin sesión no se puede comprar: se abre el login.
    if (!this.auth.logueado()) {
      this.ui.abrir('login');
      this.ui.aviso('Inicia sesión para confirmar tu pedido.', 'error');
      return;
    }
    this.enviando.set(true);
    this.error.set('');

    this.pedidosApi.crear(this.carrito.items()).subscribe({
      next: r => {
        this.enviando.set(false);
        this.carrito.vaciar();
        this.ui.aviso(r.mensaje);
        this.abierto.set(r.pedido.id);
        this.ui.pestanaCarrito.set('pedidos');   // muestra el pedido nuevo
      },
      error: (e: HttpErrorResponse) => {
        this.enviando.set(false);
        this.error.set(e.error?.detail ?? 'No se pudo registrar el pedido.');
        this.actualizarStock();
      }
    });
  }

  // Si la API dijo que no hay stock, se actualizan los datos del carrito.
  private actualizarStock(): void {
    this.productosApi.listar().subscribe(r => {
      this.carrito.items.update(lista => lista
        .map(i => {
          const actual = r.productos.find(p => p.id === i.producto.id);
          return actual ? { producto: actual, cantidad: Math.min(i.cantidad, actual.stock) } : null;
        })
        .filter((i): i is NonNullable<typeof i> => i !== null && i.cantidad > 0));
    });
  }
}
