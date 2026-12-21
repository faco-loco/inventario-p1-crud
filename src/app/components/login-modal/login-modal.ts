// =====================================================
// MODAL DE LOGIN
// Si el usuario es ADMIN -> se abre el panel /admin.
// Si es CLIENTE -> se queda en la tienda y ya puede
// usar el carrito.
// =====================================================
import { Component, effect, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Modal } from '../modal/modal';
import { AuthService } from '../../services/auth';
import { UiService } from '../../services/ui';

@Component({
  selector: 'app-login-modal',
  standalone: true,
  imports: [Modal, ReactiveFormsModule],
  template: `
    <app-modal
      [abierto]="ui.modal() === 'login'"
      etiqueta="Bienvenido de vuelta"
      titulo="Iniciar sesión"
      (cerrar)="ui.cerrar()">

      @if (error()) { <p class="alerta-caja">{{ error() }}</p> }

      <form [formGroup]="formulario" (ngSubmit)="entrar()">
        <label class="campo">
          <span>Email</span>
          <input type="email" formControlName="email" placeholder="tu@correo.com" autocomplete="username" />
        </label>
        <label class="campo">
          <span>Password</span>
          <input type="password" formControlName="password" placeholder="••••••" autocomplete="current-password" />
        </label>

        <button type="submit" class="btn btn-vino btn-bloque" [disabled]="formulario.invalid || cargando()">
          {{ cargando() ? 'Entrando…' : 'Login' }}
        </button>
      </form>

      <p class="modal-pie">
        ¿No tienes cuenta?
        <button type="button" class="enlace" (click)="ui.abrir('registro')">Regístrate aquí</button>
      </p>

      <div class="demo">
        <small>Cuentas de prueba</small>
        <button type="button" class="chip" (click)="usarDemo('admin@stocklab.com', 'Admin123')">👑 Admin</button>
        <button type="button" class="chip" (click)="usarDemo('cliente@stocklab.com', 'Cliente123')">🛍️ Cliente</button>
      </div>
    </app-modal>
  `
})
export class LoginModal {
  ui = inject(UiService);
  private auth = inject(AuthService);
  private router = inject(Router);

  error = signal('');
  cargando = signal(false);

  formulario = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] })
  });

  constructor() {
    // Cuando se abre el modal: limpia el error y, si alguien
    // acaba de registrarse, escribe su email automáticamente.
    effect(() => {
      if (this.ui.modal() === 'login') {
        this.error.set('');
        const email = this.ui.emailSugerido();
        if (email) this.formulario.patchValue({ email, password: '' });
      }
    });
  }

  usarDemo(email: string, password: string): void {
    this.formulario.setValue({ email, password });
  }

  entrar(): void {
    if (this.formulario.invalid) return;
    this.cargando.set(true);
    this.error.set('');

    this.auth.login(this.formulario.getRawValue()).subscribe({
      next: ({ usuario }) => {
        this.cargando.set(false);
        this.formulario.reset();
        this.ui.emailSugerido.set('');
        this.ui.cerrar();
        this.ui.aviso('¡Hola, ' + usuario.nombre + '!');
        // Según el ROL se decide a dónde ir.
        if (usuario.rol === 'admin') {
          this.router.navigate(['/admin']);
        }
      },
      error: (e: HttpErrorResponse) => {
        this.cargando.set(false);
        this.error.set(e.status === 0
          ? 'No se pudo conectar con la API. ¿Está encendido el backend?'
          : e.error?.detail ?? 'No se pudo iniciar sesión.');
      }
    });
  }
}
