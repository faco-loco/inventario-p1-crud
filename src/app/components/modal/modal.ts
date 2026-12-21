// =====================================================
// COMPONENTE REUTILIZABLE: MODAL (ventana emergente)
//
// Se usa así:
//   <app-modal [abierto]="algo" titulo="Hola" (cerrar)="...">
//      ...contenido...
//   </app-modal>
//
// - @Input  recibe datos del componente padre.
// - @Output avisa al padre (aquí: "quiero cerrarme").
// - <ng-content> muestra lo que el padre pone adentro.
// =====================================================
import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';

@Component({
  selector: 'app-modal',
  standalone: true,
  template: `
    @if (abierto) {
      <div class="modal-fondo" (click)="cerrar.emit()">
        <section
          class="modal"
          [class.modal-lateral]="lateral"
          [class.modal-ancho]="ancho"
          role="dialog"
          aria-modal="true"
          (click)="$event.stopPropagation()">
          <header class="modal-cabecera">
            <div>
              @if (etiqueta) { <small>{{ etiqueta }}</small> }
              <h3>{{ titulo }}</h3>
            </div>
            <button type="button" class="modal-x" aria-label="Cerrar" (click)="cerrar.emit()">✕</button>
          </header>
          <div class="modal-cuerpo">
            <ng-content />
          </div>
        </section>
      </div>
    }
  `
})
export class Modal {
  @Input() abierto = false;
  @Input() titulo = '';
  @Input() etiqueta = '';
  @Input() lateral = false;     // se abre desde la derecha (carrito)
  @Input() ancho = false;
  @Output() cerrar = new EventEmitter<void>();

  // @HostListener escucha la tecla Escape en toda la página.
  @HostListener('document:keydown.escape')
  alPresionarEscape(): void {
    if (this.abierto) this.cerrar.emit();
  }
}
