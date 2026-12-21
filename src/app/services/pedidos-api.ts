// =====================================================
// SERVICIO: PEDIDOS API
// Habla con las rutas /pedidos de FastAPI.
// =====================================================
import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { EstadoPedido, ItemCarrito, Pedido, RespuestaPedidos } from '../models/pedido';

const API_URL = environment.apiUrl;

@Service()
export class PedidosApi {
  private http = inject(HttpClient);

  // CREATE: el cliente compra lo que tiene en el carrito. POST /pedidos
  crear(items: ItemCarrito[]) {
    const cuerpo = {
      items: items.map(i => ({ producto_id: i.producto.id, cantidad: i.cantidad }))
    };
    return this.http.post<{ mensaje: string; pedido: Pedido }>(API_URL + '/pedidos', cuerpo);
  }

  // READ: pedidos del usuario que inició sesión. GET /pedidos/mios
  mios() {
    return this.http.get<RespuestaPedidos>(API_URL + '/pedidos/mios');
  }

  // READ: todos los pedidos (admin). GET /pedidos
  todos() {
    return this.http.get<RespuestaPedidos>(API_URL + '/pedidos');
  }

  // UPDATE: cambiar estado (admin). PUT /pedidos/{id}/estado
  cambiarEstado(id: number, estado: EstadoPedido) {
    return this.http.put<{ mensaje: string }>(API_URL + '/pedidos/' + id + '/estado', { estado });
  }
}
