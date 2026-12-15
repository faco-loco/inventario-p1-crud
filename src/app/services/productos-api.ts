// =====================================================
// SERVICIO: PRODUCTOS API
//
// Un servicio concentra la comunicacion con el backend.
// El componente NO sabe nada de URLs: solo llama a
// estos metodos. Si manana cambia la direccion de la
// API, se cambia en UN solo lugar (API_URL).
// =====================================================

// Service: decorador de Angular 22 que registra la clase
// como servicio disponible en toda la aplicacion
import { Service, inject } from '@angular/core';

// HttpClient: el cliente HTTP de Angular.
// Devuelve Observables (flujos de datos de RxJS).
import { HttpClient } from '@angular/common/http';

// environment: archivo de configuracion por entorno.
import { environment } from '../../environments/environment';

// Tipos que describen los datos que viajan
import {
  Producto,
  ProductoNuevo,
  RespuestaLista,
  RespuestaStockBajo,
  RespuestaBusqueda,
  RespuestaValor,
  RespuestaOperacion
} from '../models/producto';

// Direccion base de la API de FastAPI
const API_URL = environment.apiUrl;

@Service()
export class ProductosApi {

  // inject() obtiene HttpClient del inyector de Angular.
  private http = inject(HttpClient);

  // READ: todos los productos. GET /productos
  listar() {
    return this.http.get<RespuestaLista>(API_URL + '/productos');
  }

  // READ: un producto por id. GET /productos/{id}
  obtener(id: number) {
    return this.http.get<Producto>(API_URL + '/productos/' + id);
  }

  // READ: buscar por nombre. GET /productos/buscar?nombre=...
  buscar(nombre: string) {
    return this.http.get<RespuestaBusqueda>(
      API_URL + '/productos/buscar',
      { params: { nombre } }
    );
  }

  // READ: productos con menos de 5 unidades. GET /productos/stock-bajo
  stockBajo() {
    return this.http.get<RespuestaStockBajo>(API_URL + '/productos/stock-bajo');
  }

  // READ: valor total del inventario. GET /inventario/valor
  valorInventario() {
    return this.http.get<RespuestaValor>(API_URL + '/inventario/valor');
  }

  // CREATE: registrar un producto. POST /productos
  crear(producto: ProductoNuevo) {
    return this.http.post<RespuestaOperacion>(API_URL + '/productos', producto);
  }

  // UPDATE: modificar un producto. PUT /productos/{id}
  actualizar(id: number, producto: ProductoNuevo) {
    return this.http.put<RespuestaOperacion>(API_URL + '/productos/' + id, producto);
  }

  // DELETE: eliminar un producto. DELETE /productos/{id}
  eliminar(id: number) {
    return this.http.delete<RespuestaOperacion>(API_URL + '/productos/' + id);
  }
}