import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Producto } from '../../models/producto';

@Component({
  selector: 'app-producto-tarjeta',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './producto-tarjeta.html'
})
export class ProductoTarjeta {
  // @Input recibe datos del componente padre.
  @Input({ required: true }) producto!: Producto;

  // @Output envía eventos al componente padre.
  @Output() editar = new EventEmitter<number>();
  @Output() borrar = new EventEmitter<number>();
}