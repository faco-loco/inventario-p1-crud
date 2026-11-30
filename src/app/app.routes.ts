import { Routes } from '@angular/router';
import { Inicio } from './pages/inicio/inicio';
import { Productos } from './pages/productos/productos';
import { ProductoFormulario } from './pages/producto-formulario/producto-formulario';
import { ProductoDetalle } from './pages/producto-detalle/producto-detalle';

export const routes: Routes = [
  { path: '', component: Inicio },
  { path: 'productos', component: Productos },
  { path: 'productos/nuevo', component: ProductoFormulario },
  { path: 'productos/editar/:id', component: ProductoFormulario },
  { path: 'productos/:id', component: ProductoDetalle },
  { path: '**', redirectTo: '' }
];