import { Component, inject } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductosService } from '../../services/productos';

@Component({
  selector: 'app-producto-formulario',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './producto-formulario.html'
})
export class ProductoFormulario {
  private servicio = inject(ProductosService);
  private ruta = inject(ActivatedRoute);
  private router = inject(Router);

  id = Number(this.ruta.snapshot.paramMap.get('id'));
  editando = this.id > 0;
  error = '';

  // Reto 4: el nombre no puede repetirse, sin importar mayúsculas o minúsculas.
  private nombreUnico = (control: AbstractControl): ValidationErrors | null =>
    this.servicio.existeNombre(control.value ?? '', this.id) ? { repetido: true } : null;

  formulario = new FormGroup({
    nombre: new FormControl('', { nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), this.nombreUnico] }),
    categoria: new FormControl('', { nonNullable: true,
      validators: [Validators.required] }),
    precio: new FormControl(1, { nonNullable: true,
      validators: [Validators.required, Validators.min(0.01)] }),
    stock: new FormControl(0, { nonNullable: true,
      validators: [Validators.required, Validators.min(0)] })
  });

  constructor() {
    if (this.editando) {
      const producto = this.servicio.buscar(this.id);
      if (producto) this.formulario.patchValue(producto);
      else this.error = 'El producto no existe.';
    }
  }

  guardar(): void {
    if (this.formulario.invalid || this.error) {
      this.formulario.markAllAsTouched();
      return;
    }
    const datos = this.formulario.getRawValue();
    if (this.editando) this.servicio.actualizar(this.id, datos);
    else this.servicio.crear(datos);
    this.router.navigate(['/productos']);
  }
}