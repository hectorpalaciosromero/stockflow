import { Injectable } from '@angular/core';

const ESTADO_CLASS_MAP: Record<string, string> = {
  'CREADO': 'badge--primary',
  'CONFIRMADO': 'badge--accent',
  'EN_PREPARACION': 'badge--warning',
  'DESPACHADO': 'badge--success',
  'ENTREGADO': 'badge--success',
  'CANCELADO': 'badge--danger'
};

@Injectable({ providedIn: 'root' })
export class UiUtilsService {

  getEstadoClass(estado: string): string {
    return ESTADO_CLASS_MAP[estado] || 'badge--muted';
  }
}
