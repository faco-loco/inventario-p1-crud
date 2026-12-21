// =====================================================
// SERVICIO: USUARIOS API (solo administrador)
// =====================================================
import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { RespuestaUsuarios, Rol } from '../models/usuario';

const API_URL = environment.apiUrl;

@Service()
export class UsuariosApi {
  private http = inject(HttpClient);

  // GET /usuarios
  listar() {
    return this.http.get<RespuestaUsuarios>(API_URL + '/usuarios');
  }

  // PUT /usuarios/{id}/rol
  cambiarRol(id: number, rol: Rol) {
    return this.http.put<{ mensaje: string }>(API_URL + '/usuarios/' + id + '/rol', { rol });
  }

  // DELETE /usuarios/{id}
  eliminar(id: number) {
    return this.http.delete<{ mensaje: string }>(API_URL + '/usuarios/' + id);
  }
}
