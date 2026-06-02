import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { StockResponse, StockInicializarRequest, StockRequest, MovimientoStock } from '../models/models';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class InventarioService {
  private apiUrl = `${environment.apiUrl}/api/inventario`;

  constructor(private http: HttpClient) {}

  listar(): Observable<StockResponse[]> {
    return this.http.get<StockResponse[]>(this.apiUrl);
  }

  obtenerPorProducto(productoId: number): Observable<StockResponse> {
    return this.http.get<StockResponse>(`${this.apiUrl}/producto/${productoId}`);
  }

  inicializar(request: StockInicializarRequest): Observable<StockResponse> {
    return this.http.post<StockResponse>(`${this.apiUrl}/inicializar`, request);
  }

  registrarEntrada(request: StockRequest): Observable<StockResponse> {
    return this.http.put<StockResponse>(`${this.apiUrl}/entrada`, request);
  }

  registrarSalida(request: StockRequest): Observable<StockResponse> {
    return this.http.put<StockResponse>(`${this.apiUrl}/salida`, request);
  }

  stockBajo(): Observable<StockResponse[]> {
    return this.http.get<StockResponse[]>(`${this.apiUrl}/stock-bajo`);
  }

  movimientos(productoId: number): Observable<MovimientoStock[]> {
    return this.http.get<MovimientoStock[]>(`${this.apiUrl}/movimientos/${productoId}`);
  }
}
