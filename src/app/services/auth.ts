// =====================================================
// SERVICIO: AUTENTICACIÓN (registro, login, logout)
//
// Guarda QUIÉN inició sesión y su TOKEN.
// - El token es la "pulsera" que la API le entrega al
//   iniciar sesión; se envía en cada petición (ver
//   auth.interceptor.ts) para que la API sepa quién es.
// - Se guarda en localStorage para que la sesión no se
//   pierda al recargar la página.
// =====================================================
import { Service, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { DatosLogin, DatosRegistro, RespuestaLogin, Usuario } from '../models/usuario';

const API_URL = environment.apiUrl;
const CLAVE = 'stocklab-sesion';     // nombre del dato en localStorage

@Service()
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  // Estado de la sesión (signals: la pantalla se actualiza sola).
  readonly usuario = signal<Usuario | null>(null);
  readonly token = signal<string | null>(null);

  // computed: valores que se calculan a partir de otras signals.
  readonly logueado = computed(() => this.usuario() !== null);
  readonly esAdmin = computed(() => this.usuario()?.rol === 'admin');

  constructor() {
    // Al abrir o recargar la página, se recupera la sesión guardada.
    try {
      const guardada = localStorage.getItem(CLAVE);
      if (guardada) {
        const sesion: RespuestaLogin = JSON.parse(guardada);
        this.token.set(sesion.token);
        this.usuario.set(sesion.usuario);
      }
    } catch {
      localStorage.removeItem(CLAVE);
    }
  }

  // POST /auth/registro -> crea una cuenta de cliente.
  registro(datos: DatosRegistro) {
    return this.http.post<{ mensaje: string; usuario: Usuario }>(API_URL + '/auth/registro', datos);
  }

  // POST /auth/login -> si es correcto, guarda token y usuario.
  login(datos: DatosLogin) {
    return this.http.post<RespuestaLogin>(API_URL + '/auth/login', datos).pipe(
      tap(respuesta => {
        this.token.set(respuesta.token);
        this.usuario.set(respuesta.usuario);
        localStorage.setItem(CLAVE, JSON.stringify(respuesta));
      })
    );
  }

  // POST /auth/logout -> la API borra el token y aquí se limpia todo.
  logout(): void {
    const token = this.token();
    if (token) {
      this.http.post(API_URL + '/auth/logout', {}, {
        headers: { Authorization: 'Bearer ' + token }
      }).subscribe({ error: () => {} });
    }
    this.limpiarSesion();
    this.router.navigate(['/']);
  }

  // Borra la sesión del navegador (también se usa si el token vence).
  limpiarSesion(): void {
    this.token.set(null);
    this.usuario.set(null);
    localStorage.removeItem(CLAVE);
  }
}
