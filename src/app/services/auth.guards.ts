// =====================================================
// GUARD: protege las rutas del panel de administrador
//
// Antes de entrar a /admin, Angular ejecuta esta función.
// - Si devuelve true  -> deja pasar.
// - Si devuelve una UrlTree -> redirige a otra ruta.
// =====================================================
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth';
import { UiService } from './ui';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const ui = inject(UiService);
  const router = inject(Router);

  if (auth.esAdmin()) return true;

  if (!auth.logueado()) {
    ui.abrir('login');
    ui.aviso('Inicia sesión como administrador.', 'error');
  } else {
    ui.aviso('Solo el administrador puede entrar al panel.', 'error');
  }
  return router.createUrlTree(['/']);
};
