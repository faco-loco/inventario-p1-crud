// =====================================================
// LAYOUT DEL ADMINISTRADOR
// Menú lateral + <router-outlet> donde se dibujan las
// rutas hijas (children): usuarios, pedidos, productos
// y reportes.
// =====================================================
import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, DatePipe],
  template: `
    <div class="admin">
      <aside class="admin-menu">
        <a routerLink="/" class="marca marca-clara">
          <span class="marca-sello">S</span>
          <span class="marca-texto">Stock<em>Lab</em></span>
        </a>
        <p class="admin-etiqueta">Panel de administración</p>

        <nav class="admin-nav">
          <a routerLink="usuarios" routerLinkActive="activo"><span>👥</span> Usuarios</a>
          <a routerLink="pedidos" routerLinkActive="activo"><span>🧾</span> Pedidos</a>
          <a routerLink="productos" routerLinkActive="activo"><span>📦</span> Productos</a>
          <a routerLink="reportes" routerLinkActive="activo"><span>📊</span> Reportes</a>
        </nav>

        @if (auth.usuario(); as u) {
          <div class="admin-usuario">
            <span class="avatar-mini avatar-oro">{{ u.nombre[0] }}{{ u.apellido[0] }}</span>
            <div>
              <b>{{ u.nombre }} {{ u.apellido }}</b>
              <small>{{ u.email }}</small>
            </div>
          </div>
        }
        <a routerLink="/" class="admin-enlace">← Ver tienda</a>
        <button type="button" class="admin-enlace" (click)="auth.logout()">Cerrar sesión</button>
      </aside>

      <section class="admin-contenido">
        <header class="admin-barra">
          <span>{{ hoy | date: 'EEEE d MMMM, y' }}</span>
          <span class="rol-chip">👑 Administrador</span>
        </header>
        <div class="admin-pagina">
          <router-outlet />
        </div>
      </section>
    </div>
  `
})
export class AdminLayout {
  auth = inject(AuthService);
  hoy = new Date();
}
