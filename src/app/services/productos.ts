import { Injectable } from '@angular/core';
import { Producto, ProductoEntrada } from '../models/producto';
import { environment } from '../../environments/environment';

// @Injectable permite compartir una instancia entre páginas.
@Injectable({ providedIn: 'root' })
export class ProductosService {
  private readonly clave = environment.storageKey;

  // Productos de ejemplo para el primer arranque.
  private iniciales: Producto[] = [
    { id: 1, nombre: 'Laptop', categoria: 'Computadoras', precio: 750, stock: 10 },
    { id: 2, nombre: 'Mouse', categoria: 'Perifericos', precio: 18, stock: 3 },
    { id: 3, nombre: 'Teclado', categoria: 'Perifericos', precio: 30, stock: 15 },
    { id: 4, nombre: 'Monitor', categoria: 'Computadoras', precio: 190, stock: 4 },
    { id: 5, nombre: 'Router', categoria: 'Redes', precio: 65, stock: 8 },
    { id: 6, nombre: 'Tablet', categoria: 'Computadoras', precio: 320, stock: 6 },
    { id: 7, nombre: 'Impresora', categoria: 'Computadoras', precio: 140, stock: 2 },
    { id: 8, nombre: 'PC de escritorio', categoria: 'Computadoras', precio: 520, stock: 5 },
    { id: 9, nombre: 'Audifonos', categoria: 'Perifericos', precio: 25, stock: 20 },
    { id: 10, nombre: 'Webcam', categoria: 'Perifericos', precio: 40, stock: 7 },
    { id: 11, nombre: 'Parlantes', categoria: 'Perifericos', precio: 35, stock: 3 },
    { id: 12, nombre: 'Switch', categoria: 'Redes', precio: 48, stock: 6 },
    { id: 13, nombre: 'Cable de red', categoria: 'Redes', precio: 6, stock: 50 },
    { id: 14, nombre: 'Repetidor WiFi', categoria: 'Redes', precio: 28, stock: 4 },
    { id: 15, nombre: 'Access Point', categoria: 'Redes', precio: 85, stock: 5 }
  ];

  constructor() {
    // Se ejecuta al crear el servicio por primera vez.
    if (localStorage.getItem(this.clave) === null) {
      this.guardar(this.iniciales);
    }
  }

  private guardar(productos: Producto[]): void {
    localStorage.setItem(this.clave, JSON.stringify(productos));
  }

  listar(): Producto[] {
    const texto = localStorage.getItem(this.clave);
    return texto ? JSON.parse(texto) as Producto[] : [];
  }

  buscar(id: number): Producto | undefined {
    return this.listar().find(p => p.id === id);
  }

  crear(datos: ProductoEntrada): Producto {
    const productos = this.listar();
    const id = Math.max(0, ...productos.map(p => p.id)) + 1;
    const nuevo: Producto = { id, ...datos };
    productos.push(nuevo);
    this.guardar(productos);
    return nuevo;
  }

  actualizar(id: number, datos: ProductoEntrada): boolean {
    const productos = this.listar();
    const posicion = productos.findIndex(p => p.id === id);
    if (posicion === -1) return false;
    productos[posicion] = { id, ...datos };
    this.guardar(productos);
    return true;
  }

  eliminar(id: number): boolean {
    const productos = this.listar();
    const restantes = productos.filter(p => p.id !== id);
    if (restantes.length === productos.length) return false;
    this.guardar(restantes);
    return true;
  }

  // Reto 4: indica si ya existe un producto con ese nombre, sin importar mayúsculas.
  // excluirId sirve al editar: el producto no se compara consigo mismo.
  existeNombre(nombre: string, excluirId = 0): boolean {
    const buscado = nombre.trim().toLowerCase();
    return this.listar().some(p =>
      p.id !== excluirId && p.nombre.trim().toLowerCase() === buscado
    );
  }
}