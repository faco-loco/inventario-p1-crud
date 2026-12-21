// =====================================================
// MODAL DE REGISTRO
// Crea una cuenta de CLIENTE. Al terminar, abre el modal
// de login con el email ya escrito (hay que loguearse).
// =====================================================
import { Component, effect, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Modal } from '../modal/modal';
import { AuthService } from '../../services/auth';
import { UiService } from '../../services/ui';

@Component({
  selector: 'app-registro-modal',
  standalone: true,
  imports: [Modal, ReactiveFormsModule],
  template: `
    <app-modal
      [abierto]="ui.modal() === 'registro'"
      etiqueta="Rol: cliente"
      titulo="Crear cuenta"
      (cerrar)="ui.cerrar()">

      @if (error()) { <p class="alerta-caja">{{ error() }}</p> }

      <form [formGroup]="formulario" (ngSubmit)="registrar()">
        <div class="dos-columnas">
          <label class="campo">
            <span>Nombre</span>
            <input formControlName="nombre" placeholder="Francisco" />
            @if (invalido('nombre')) { <small class="alerta">Mínimo 2 letras.</small> }
          </label>
          <label class="campo">
            <span>Apellido</span>
            <input formControlName="apellido" placeholder="Pástor" />
            @if (invalido('apellido')) { <small class="alerta">Mínimo 2 letras.</small> }
          </label>
        </div>

        <label class="campo">
          <span>Email</span>
          <input type="email" formControlName="email" placeholder="tu@correo.com" />
          @if (invalido('email')) { <small class="alerta">Escribe un email válido.</small> }
        </label>

        <div class="dos-columnas">
          <label class="campo">
            <span>Password</span>
            <input type="password" formControlName="password" placeholder="Mínimo 6 caracteres" />
            @if (invalido('password')) { <small class="alerta">Mínimo 6 caracteres.</small> }
          </label>
          <label class="campo">
            <span>Edad</span>
            <input type="number" formControlName="edad" min="1" />
            @if (invalido('edad')) { <small class="alerta">Edad entre 1 y 120.</small> }
          </label>
        </div>

        <button type="submit" class="btn btn-vino btn-bloque" [disabled]="formulario.invalid || cargando()">
          {{ cargando() ? 'Creando…' : 'Registrarme' }}
        </button>
      </form>

      <p class="modal-pie">
        ¿Ya tienes cuenta?
        <button type="button" class="enlace" (click)="ui.abrir('login')">Inicia sesión</button>
      </p>
    </app-modal>
  `
})
export class RegistroModal {
  ui = inject(UiService);
  private auth = inject(AuthService);

  error = signal('');
  cargando = signal(false);

  formulario = new FormGroup({
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    apellido: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(6)] }),
    edad: new FormControl(18, { nonNullable: true, validators: [Validators.required, Validators.min(1), Validators.max(120)] })
  });

  constructor() {
    effect(() => { if (this.ui.modal() === 'registro') this.error.set(''); });
  }

  invalido(campo: keyof typeof this.formulario.controls): boolean {
    const control = this.formulario.controls[campo];
    return control.touched && control.invalid;
  }

  registrar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    this.cargando.set(true);
    const datos = this.formulario.getRawValue();

    this.auth.registro(datos).subscribe({
      next: () => {
        this.cargando.set(false);
        this.formulario.reset();
        // Después de registrarse, hay que iniciar sesión.
        this.ui.emailSugerido.set(datos.email);
        this.ui.abrir('login');
        this.ui.aviso('Cuenta creada. Ahora inicia sesión.');
      },
      error: (e: HttpErrorResponse) => {
        this.cargando.set(false);
        this.error.set(e.status === 0
          ? 'No se pudo conectar con la API.'
          : typeof e.error?.detail === 'string' ? e.error.detail : 'Revisa los datos.');
      }
    });
  }
}
