import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [RouterLink],
  template: `
    <h2>Bienvenidos al inventario</h2>
    <p>Aprenderemos rutas, servicios, modelos y CRUD.</p>
    <a routerLink="/productos">Ver productos</a>
  `
})
export class Inicio {}