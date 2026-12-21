// =====================================================
// ADMIN · USUARIOS
// Lista de usuarios, cambio de rol y eliminación.
// =====================================================
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Usuario, Rol } from '../../../models/usuario';
import { UsuariosApi } from '../../../services/usuarios-api';
import { AuthService } from '../../../services/auth';
import { UiService } from '../../../services/ui';
import { Modal } from '../../../components/modal/modal';

@Component({
  selector: 'app-admin-usuarios',
  standalone: true,
  imports: [FormsModule, Modal],
  template: `
    <div class="cabeza-pagina">
      <div>
        <p class="sobretitulo">Gestión</p>
        <h1>Usuarios</h1>
      </div>
      <input class="buscar-tabla" [ngModel]="texto()" (ngModelChange)="texto.set($event)" placeholder="Buscar por nombre o email…" />
    </div>

    <div class="kpis kpis-3">
      <div class="kpi"><small>Total</small><strong>{{ usuarios().length }}</strong></div>
      <div class="kpi"><small>Administradores</small><strong>{{ contar('admin') }}</strong></div>
      <div class="kpi"><small>Clientes</small><strong>{{ contar('cliente') }}</strong></div>
    </div>

    <div class="tabla-caja">
      <table class="tabla">
        <thead>
          <tr><th>#</th><th>Nombre</th><th>Email</th><th>Edad</th><th>Rol</th><th>Pedidos</th><th></th></tr>
        </thead>
        <tbody>
          @for (u of filtrados(); track u.id) {
            <tr>
              <td class="tenue">{{ u.id }}</td>
              <td>
                <span class="persona">
                  <span class="avatar-mini">{{ u.nombre[0] }}{{ u.apellido[0] }}</span>
                  <b>{{ u.nombre }} {{ u.apellido }}</b>
                </span>
              </td>
              <td>{{ u.email }}</td>
              <td>{{ u.edad }}</td>
              <td>
                <select class="selector" [ngModel]="u.rol" (ngModelChange)="cambiarRol(u, $event)" [disabled]="u.id === miId()">
                  <option value="cliente">Cliente</option>
                  <option value="admin">Admin</option>
                </select>
              </td>
              <td><span class="pastilla">{{ u.pedidos }}</span></td>
              <td class="derecha">
                @if (u.id !== miId()) {
                  <button type="button" class="btn-mini btn-mini-rojo" (click)="aEliminar.set(u)">Eliminar</button>
                } @else {
                  <span class="tenue">Tú</span>
                }
              </td>
            </tr>
          } @empty {
            <tr><td colspan="7" class="vacio">No hay usuarios.</td></tr>
          }
        </tbody>
      </table>
    </div>

    <!-- Modal de confirmación -->
    <app-modal [abierto]="aEliminar() !== null" etiqueta="Confirmar" titulo="Eliminar usuario" (cerrar)="aEliminar.set(null)">
      @if (aEliminar(); as u) {
        <p>¿Seguro que quieres eliminar a <b>{{ u.nombre }} {{ u.apellido }}</b>? Esta acción no se puede deshacer.</p>
        <div class="fila-botones">
          <button type="button" class="btn btn-suave" (click)="aEliminar.set(null)">Cancelar</button>
          <button type="button" class="btn btn-rojo" (click)="eliminar(u)">Sí, eliminar</button>
        </div>
      }
    </app-modal>
  `
})
export class AdminUsuarios {
  private api = inject(UsuariosApi);
  private auth = inject(AuthService);
  private ui = inject(UiService);

  usuarios = signal<Usuario[]>([]);
  texto = signal('');
  aEliminar = signal<Usuario | null>(null);
  miId = computed(() => this.auth.usuario()?.id);

  // Filtra por nombre, apellido o email.
  filtrados = computed(() => {
    const t = this.texto().trim().toLowerCase();
    return this.usuarios().filter(u =>
      (u.nombre + ' ' + u.apellido + ' ' + u.email).toLowerCase().includes(t));
  });

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.api.listar().subscribe(r => this.usuarios.set(r.usuarios));
  }

  contar(rol: Rol): number {
    return this.usuarios().filter(u => u.rol === rol).length;
  }

  cambiarRol(u: Usuario, rol: Rol): void {
    this.api.cambiarRol(u.id, rol).subscribe({
      next: r => { this.ui.aviso(r.mensaje); this.cargar(); },
      error: (e: HttpErrorResponse) => { this.ui.aviso(e.error?.detail ?? 'Error', 'error'); this.cargar(); }
    });
  }

  eliminar(u: Usuario): void {
    this.api.eliminar(u.id).subscribe({
      next: r => { this.ui.aviso(r.mensaje); this.aEliminar.set(null); this.cargar(); },
      error: (e: HttpErrorResponse) => this.ui.aviso(e.error?.detail ?? 'Error', 'error')
    });
  }
}
