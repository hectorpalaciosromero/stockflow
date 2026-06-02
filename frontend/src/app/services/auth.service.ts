import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { LoginRequest, RegisterRequest, AuthResponse } from '../models/models';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = `${environment.apiUrl}/api/auth`;

  constructor(private http: HttpClient) {}

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, request).pipe(
      tap(response => this.saveSession(response))
    );
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, request).pipe(
      tap(response => this.saveSession(response))
    );
  }

  logout(): void {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('user_nombre');
    localStorage.removeItem('user_email');
    localStorage.removeItem('user_rol');
  }

  getToken(): string | null {
    return localStorage.getItem('jwt_token');
  }

  getUserName(): string {
    return localStorage.getItem('user_nombre') || '';
  }

  getUserEmail(): string {
    return localStorage.getItem('user_email') || '';
  }

  getUserRol(): string {
    return localStorage.getItem('user_rol') || '';
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const exp = payload.exp * 1000;
      return Date.now() < exp;
    } catch {
      return false;
    }
  }

  private saveSession(response: AuthResponse): void {
    localStorage.setItem('jwt_token', response.token);
    localStorage.setItem('user_nombre', response.nombre);
    localStorage.setItem('user_email', response.email);
    localStorage.setItem('user_rol', response.rol);
  }
}
