// =====================================================
// INTERCEPTOR: agrega el token a TODAS las peticiones
//
// Un interceptor es una función que "intercepta" cada
// petición HTTP antes de que salga hacia la API.
// Así no hay que poner el token a mano en cada servicio.
//
//   Componente -> Servicio -> INTERCEPTOR -> API
// =====================================================
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth';
import { UiService } from './ui';

export const authInterceptor: HttpInterceptorFn = (peticion, siguiente) => {
  const auth = inject(AuthService);
  const ui = inject(UiService);
  const token = auth.token();

  // Si hay sesión, se clona la petición con el encabezado Authorization.
  const conToken = token && !peticion.headers.has('Authorization')
    ? peticion.clone({ setHeaders: { Authorization: 'Bearer ' + token } })
    : peticion;

  return siguiente(conToken).pipe(
    catchError((error: HttpErrorResponse) => {
      // 401 = el token ya no sirve: se cierra la sesión en el navegador.
      if (error.status === 401 && token && !peticion.url.includes('/auth/')) {
        auth.limpiarSesion();
        ui.aviso('Tu sesión venció. Vuelve a iniciar sesión.', 'error');
        ui.abrir('login');
      }
      return throwError(() => error);
    })
  );
};
