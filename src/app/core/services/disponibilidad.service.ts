import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../api.config';
import { Disponibilidad, DisponibilidadRequest } from '../models/sesion.models';

@Injectable({ providedIn: 'root' })
export class DisponibilidadService {
  private readonly http = inject(HttpClient);

  listarActivas(): Observable<Disponibilidad[]> {
    return this.http.get<Disponibilidad[]>(`${API_URL}/disponibilidades`);
  }

  listarMias(): Observable<Disponibilidad[]> {
    return this.http.get<Disponibilidad[]>(`${API_URL}/disponibilidades/mias`);
  }

  crear(datos: DisponibilidadRequest): Observable<Disponibilidad> {
    return this.http.post<Disponibilidad>(`${API_URL}/disponibilidades`, datos);
  }

  actualizar(id: number, datos: DisponibilidadRequest): Observable<Disponibilidad> {
    return this.http.put<Disponibilidad>(`${API_URL}/disponibilidades/${id}`, datos);
  }

  cambiarEstado(id: number, activo: boolean): Observable<Disponibilidad> {
    return this.http.patch<Disponibilidad>(`${API_URL}/disponibilidades/${id}/estado`, { activo });
  }
}
