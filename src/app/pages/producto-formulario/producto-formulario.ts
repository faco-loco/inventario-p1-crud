import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Producto } from '../../models/producto';
import { ProductosApi } from '../../services/productos-api';

@Component({
  selector: 'app-producto-formulario',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './producto-formulario.html'
})
export class ProductoFormulario {
  private api = inject(ProductosApi);
  private ruta = inject(ActivatedRoute);
  private router = inject(Router);

  id = Number(this.ruta.snapshot.paramMap.get('id'));
  editando = this.id > 0;

  // error: problema que impide usar el formulario (API caída, producto inexistente).
  // avisoApi: mensaje que devuelve la API al guardar (por ejemplo, nombre repetido).
  error = signal('');
  avisoApi = signal('');

  // Productos que ya existen, para revisar nombres repetidos mientras se escribe.
  private existentes: Producto[] = [];

  // El nombre no puede repetirse, sin importar mayúsculas o minúsculas.
  private nombreUnico = (control: AbstractControl): ValidationErrors | null => {
    const nombre = (control.value ?? '').trim().toLowerCase();
    const repetido = this.existentes.some(p =>
      p.id !== this.id && p.nombre.trim().toLowerCase() === nombre
    );
    return repetido ? { repetido: true } : null;
  };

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
    // Se piden los productos existentes para validar nombres repetidos.
    this.api.listar().subscribe({
      next: r => {
        this.existentes = r.productos;
        this.formulario.controls.nombre.updateValueAndValidity();
      },
      error: () => this.error.set('No se pudo conectar con la API.')
    });

    // Al editar, se pide el producto a la API y se cargan sus datos.
    if (this.editando) {
      this.api.obtener(this.id).subscribe({
        next: producto => this.formulario.patchValue(producto),
        error: () => this.error.set('El producto no existe.')
      });
    }
  }

  guardar(): void {
    if (this.formulario.invalid || this.error()) {
      this.formulario.markAllAsTouched();
      return;
    }
    const datos = this.formulario.getRawValue();
    const peticion = this.editando
      ? this.api.actualizar(this.id, datos)
      : this.api.crear(datos);

    peticion.subscribe({
      next: () => this.router.navigate(['/productos']),
      error: (e: HttpErrorResponse) => this.avisoApi.set(
        e.status === 409 ? 'Ya existe un producto con ese nombre.'
          : e.status === 0 ? 'No se pudo conectar con la API.'
          : 'La API rechazó los datos.'
      )
    });
  }
}