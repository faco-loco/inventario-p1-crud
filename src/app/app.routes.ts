import { Routes } from '@angular/router';
import { adminGuard } from './services/auth.guards';

// Layouts (marcos que se repiten en varias páginas)
import { TiendaLayout } from './layouts/tienda-layout/tienda-layout';
import { AdminLayout } from './layouts/admin-layout/admin-layout';

// Páginas de la tienda (rol cliente / visitante)
import { Inicio } from './pages/inicio/inicio';
import { Productos } from './pages/productos/productos';
import { ProductoDetalle } from './pages/producto-detalle/producto-detalle';

// Páginas del administrador
import { AdminUsuarios } from './pages/admin/usuarios/admin-usuarios';
import { AdminPedidos } from './pages/admin/pedidos/admin-pedidos';
import { AdminProductos } from './pages/admin/productos/admin-productos';
import { AdminReportes } from './pages/admin/reportes/admin-reportes';

export const routes: Routes = [
  // ---------- TIENDA ----------
  // TiendaLayout tiene el header, el carrito y los modales.
  // Sus "children" se muestran dentro de su <router-outlet>.
  {
    path: '',
    component: TiendaLayout,
    children: [
      { path: '', component: Inicio },
      { path: 'productos', component: Productos },
      { path: 'productos/:id', component: ProductoDetalle }
    ]
  },

  // ---------- ADMIN ----------
  // canActivate: el guard solo deja entrar si el rol es "admin".
  // children: rutas hijas que se dibujan dentro del AdminLayout
  //   /admin/usuarios, /admin/pedidos, /admin/productos, /admin/reportes
  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'usuarios', pathMatch: 'full' },
      { path: 'usuarios', component: AdminUsuarios },
      { path: 'pedidos', component: AdminPedidos },
      { path: 'productos', component: AdminProductos },
      { path: 'reportes', component: AdminReportes }
    ]
  },

  { path: '**', redirectTo: '' }
];
