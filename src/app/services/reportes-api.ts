// =====================================================
// SERVICIO: REPORTES API (solo administrador)
// =====================================================
import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Reporte } from '../models/reporte';

const API_URL = environment.apiUrl;

@Service()
export class ReportesApi {
  private http = inject(HttpClient);

  // GET /reportes
  obtener() {
    return this.http.get<Reporte>(API_URL + '/reportes');
  }
}
