import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="hero">
      <small>Programación 1 · UCE</small>
      <h2>Controla tu inventario<br>de forma simple y rápida</h2>
      <p>
        Aplicación web con Angular conectada a una API en FastAPI y una base
        de datos MongoDB. Registra, consulta, edita y elimina productos en tiempo real.
      </p>
      <a routerLink="/productos" class="btn btn-primary">Ver productos</a>
      <a routerLink="/estadisticas" class="btn btn-ghost">Estadísticas</a>
    </section>

    <section class="tech">
      <div class="stat">
        <div class="stat-icon rojo">🅰️</div>
        <div><small>Frontend</small><strong>Angular</strong></div>
      </div>
      <div class="stat">
        <div class="stat-icon verde">⚡</div>
        <div><small>Backend</small><strong>FastAPI</strong></div>
      </div>
      <div class="stat">
        <div class="stat-icon ambar">🍃</div>
        <div><small>Base de datos</small><strong>MongoDB</strong></div>
      </div>
    </section>
  `
})
export class Inicio {}
