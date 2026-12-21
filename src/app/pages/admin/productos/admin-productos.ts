// =====================================================
// ADMIN · PRODUCTOS (CRUD completo)
// Tabla de productos + modal para crear/editar + modal
// para confirmar eliminación.
// =====================================================
import { Component, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormControl, FormGroup, FormsModule, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Producto } from '../../../models/producto';
import { ProductosApi } from '../../../services/productos-api';
import { UiService } from '../../../services/ui';
import { Modal } from '../../../components/modal/modal';
import { claseCategoria, iconoProducto } from '../../../utils/categorias';

@Component({
  selector: 'app-admin-productos',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, Modal],
  templateUrl: './admin-productos.html'
})
export class AdminProductos {
  private api = inject(ProductosApi);
  private ui = inject(UiService);

  productos = signal<Producto[]>([]);
  texto = signal('');
  formAbierto = signal(false);
  editandoId = signal<number | null>(null);
  aEliminar = signal<Producto | null>(null);
  errorForm = signal('');

  icono = iconoProducto;
  clase = claseCategoria;

  filtrados = computed(() => {
    const t = this.texto().trim().toLowerCase();
    return this.productos().filter(p => (p.nombre + ' ' + p.categoria).toLowerCase().includes(t));
  });

  valorTotal = computed(() => this.productos().reduce((s, p) => s + p.precio * p.stock, 0));
  stockBajo = computed(() => this.productos().filter(p => p.stock < 5).length);

  // Validación: el nombre no se puede repetir (sin importar mayúsculas).
  private nombreUnico = (control: AbstractControl): ValidationErrors | null => {
    const nombre = (control.value ?? '').trim().toLowerCase();
    const repetido = this.productos().some(p =>
      p.id !== this.editandoId() && p.nombre.trim().toLowerCase() === nombre);
    return repetido ? { repetido: true } : null;
  };

  formulario = new FormGroup({
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2), this.nombreUnico] }),
    categoria: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    precio: new FormControl(1, { nonNullable: true, validators: [Validators.required, Validators.min(0.01)] }),
    stock: new FormControl(0, { nonNullable: true, validators: [Validators.required, Validators.min(0)] })
  });

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.api.listar().subscribe(r => this.productos.set(r.productos));
  }

  get categorias(): string[] {
    return [...new Set(this.productos().map(p => p.categoria))].sort();
  }

  invalido(campo: keyof typeof this.formulario.controls): boolean {
    const c = this.formulario.controls[campo];
    return c.touched && c.invalid;
  }

  abrirNuevo(): void {
    this.editandoId.set(null);
    this.errorForm.set('');
    this.formulario.reset({ nombre: '', categoria: '', precio: 1, stock: 0 });
    this.formAbierto.set(true);
  }

  abrirEditar(p: Producto): void {
    this.editandoId.set(p.id);
    this.errorForm.set('');
    this.formulario.reset({ nombre: p.nombre, categoria: p.categoria, precio: p.precio, stock: p.stock });
    this.formAbierto.set(true);
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    const datos = this.formulario.getRawValue();
    const id = this.editandoId();
    // Si hay id -> PUT (actualizar). Si no -> POST (crear).
    const peticion = id ? this.api.actualizar(id, datos) : this.api.crear(datos);

    peticion.subscribe({
      next: r => {
        this.ui.aviso(r.mensaje);
        this.formAbierto.set(false);
        this.cargar();
      },
      error: (e: HttpErrorResponse) => this.errorForm.set(
        typeof e.error?.detail === 'string' ? e.error.detail : 'La API rechazó los datos.')
    });
  }

  eliminar(p: Producto): void {
    this.api.eliminar(p.id).subscribe({
      next: r => { this.ui.aviso(r.mensaje); this.aEliminar.set(null); this.cargar(); },
      error: () => this.ui.aviso('No se pudo eliminar.', 'error')
    });
  }
}
