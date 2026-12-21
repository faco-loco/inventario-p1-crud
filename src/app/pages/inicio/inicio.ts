import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { UiService } from '../../services/ui';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="portada">
      <div class="portada-texto">
        <p class="sobretitulo">Colección 2026 · Edición Programación 1</p>
        <h1>La tecnología<br>que necesitas,<br><em>con un clic.</em></h1>
        <p class="portada-lema">
          Explora el catálogo, arma tu carrito y sigue tus pedidos en tiempo real.
          Todo conectado a una API en FastAPI y una base de datos MongoDB.
        </p>
        <div class="portada-botones">
          <a routerLink="/productos" class="btn btn-vino">Ver catálogo →</a>
          @if (!auth.logueado()) {
            <button type="button" class="btn btn-borde" (click)="ui.abrir('registro')">Crear cuenta</button>
          }
        </div>
      </div>

      <div class="portada-arte" aria-hidden="true">
        <div class="orbita"></div>
        <div class="flotante f1">💻</div>
        <div class="flotante f2">🖱️</div>
        <div class="flotante f3">📡</div>
        <div class="flotante f4">⌨️</div>
        <div class="etiqueta-giratoria">✦ Tech store ✦</div>
      </div>
    </section>

    <section class="pasos">
      <article>
        <span class="paso-num">01</span>
        <h3>Regístrate</h3>
        <p>Crea tu cuenta con nombre, apellido, email, password y edad.</p>
      </article>
      <article>
        <span class="paso-num">02</span>
        <h3>Inicia sesión</h3>
        <p>La API te entrega un token y el sistema reconoce tu rol.</p>
      </article>
      <article>
        <span class="paso-num">03</span>
        <h3>Llena tu carrito</h3>
        <p>Agrega productos, ajusta cantidades y confirma el pedido.</p>
      </article>
      <article>
        <span class="paso-num">04</span>
        <h3>Sigue tu pedido</h3>
        <p>Revisa en "Mis pedidos" si está pendiente, enviado o entregado.</p>
      </article>
    </section>
  `
})
export class Inicio {
  auth = inject(AuthService);
  ui = inject(UiService);
}
