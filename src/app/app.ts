import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { UiService } from './services/ui';

// Componente raíz: solo muestra la ruta activa y los avisos flotantes.
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.html'
})
export class App {
  ui = inject(UiService);
}
