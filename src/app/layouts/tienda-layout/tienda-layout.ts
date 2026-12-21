// =====================================================
// LAYOUT DE LA TIENDA (header + página + footer + modales)
// Las páginas "hijas" (children) se muestran en su
// <router-outlet>.
// =====================================================
import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CarritoService } from '../../services/carrito';
import { UiService } from '../../services/ui';
import { LoginModal } from '../../components/login-modal/login-modal';
import { RegistroModal } from '../../components/registro-modal/registro-modal';
import { CarritoModal } from '../../components/carrito-modal/carrito-modal';

@Component({
  selector: 'app-tienda-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LoginModal, RegistroModal, CarritoModal],
  templateUrl: './tienda-layout.html'
})
export class TiendaLayout {
  auth = inject(AuthService);
  carrito = inject(CarritoService);
  ui = inject(UiService);

  anio = new Date().getFullYear();

  salir(): void {
    this.auth.logout();
    this.ui.aviso('Sesión cerrada. ¡Vuelve pronto!');
  }
}
