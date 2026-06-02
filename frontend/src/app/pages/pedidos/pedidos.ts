import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PedidoService } from '../../services/pedido.service';
import { PedidoResponse } from '../../models/models';

@Component({
  selector: 'app-pedidos',
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="topbar">
      <h1 class="topbar__title">Pedidos</h1>
      <div class="topbar__actions">
        <a routerLink="/pedidos/nuevo" class="btn btn--primary">+ Nuevo Pedido</a>
      </div>
    </div>
    <div class="page-content">
      @if (mensaje) {
        <div class="alert" [ngClass]="tipoMensaje === 'success' ? 'alert--success' : 'alert--danger'">{{ mensaje }}</div>
      }

      <div class="card">
        <div class="card__header">
          <h2>Lista de Pedidos</h2>
          <div style="display:flex;gap:8px;">
            <select [(ngModel)]="filtroEstado" (ngModelChange)="filtrar()" style="padding:6px 12px;background:var(--bg-input);border:1px solid var(--border);border-radius:var(--radius-sm);color:var(--text-primary);font-size:13px">
              <option value="">Todos los estados</option>
              <option value="CREADO">Creado</option>
              <option value="CONFIRMADO">Confirmado</option>
              <option value="EN_PREPARACION">En Preparación</option>
              <option value="DESPACHADO">Despachado</option>
              <option value="ENTREGADO">Entregado</option>
              <option value="CANCELADO">Cancelado</option>
            </select>
          </div>
        </div>
        <div class="card__body" style="padding:0">
          <table>
            <thead><tr><th>N° Pedido</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              @for (p of pedidosFiltrados; track p.id) {
                <tr>
                  <td style="color:var(--primary-light);font-weight:600">{{ p.numeroPedido }}</td>
                  <td style="color:var(--text-primary)">{{ p.clienteNombre }}</td>
                  <td>{{ p.fechaPedido | date:'dd/MM/yyyy HH:mm' }}</td>
                  <td style="color:var(--success);font-weight:700">S/ {{ p.total | number:'1.2-2' }}</td>
                  <td><span class="badge" [ngClass]="getEstadoClass(p.estado)">{{ p.estado }}</span></td>
                  <td style="display:flex;gap:4px;align-items:center">
                    <button class="btn btn--outline btn--sm" (click)="verDetalle(p)">👁️</button>
                    @if (p.estado !== 'CANCELADO' && p.estado !== 'ENTREGADO') {
                      <button class="btn btn--outline btn--sm" (click)="avanzarEstado(p)">⏩</button>
                      <button class="btn btn--danger btn--sm" (click)="cancelar(p.id)">✕</button>
                    }
                  </td>
                </tr>
              }
              @empty {
                <tr><td colspan="6"><div class="empty-state"><div class="empty-icon">🛒</div><h3>No hay pedidos registrados</h3></div></td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>


    @if (pedidoSeleccionado) {
      <div class="modal-overlay" (click)="pedidoSeleccionado = null">
        <div class="modal" (click)="$event.stopPropagation()" style="max-width:640px">
          <div class="modal__header">
            <h2>Pedido {{ pedidoSeleccionado.numeroPedido }}</h2>
            <button class="close-btn" (click)="pedidoSeleccionado = null">✕</button>
          </div>
          <div class="modal__body">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px">
              <div><strong style="color:var(--text-muted);font-size:12px">Cliente</strong><p style="color:var(--text-primary)">{{ pedidoSeleccionado.clienteNombre }}</p></div>
              <div><strong style="color:var(--text-muted);font-size:12px">Estado</strong><p><span class="badge" [ngClass]="getEstadoClass(pedidoSeleccionado.estado)">{{ pedidoSeleccionado.estado }}</span></p></div>
              <div><strong style="color:var(--text-muted);font-size:12px">Fecha</strong><p style="color:var(--text-primary)">{{ pedidoSeleccionado.fechaPedido | date:'dd/MM/yyyy HH:mm' }}</p></div>
              <div><strong style="color:var(--text-muted);font-size:12px">Total</strong><p style="color:var(--success);font-weight:700;font-size:18px">S/ {{ pedidoSeleccionado.total | number:'1.2-2' }}</p></div>
            </div>
            @if (pedidoSeleccionado.observaciones) {
              <div style="margin-bottom:16px"><strong style="color:var(--text-muted);font-size:12px">Observaciones</strong><p style="color:var(--text-secondary)">{{ pedidoSeleccionado.observaciones }}</p></div>
            }
            <table>
              <thead><tr><th>Producto</th><th>Cantidad</th><th>P. Unitario</th><th>Subtotal</th></tr></thead>
              <tbody>
                @for (d of pedidoSeleccionado.detalles; track d.id) {
                  <tr>
                    <td style="color:var(--text-primary);font-weight:500">{{ d.nombreProducto }}</td>
                    <td>{{ d.cantidad }}</td>
                    <td>S/ {{ d.precioUnitario | number:'1.2-2' }}</td>
                    <td style="color:var(--success);font-weight:600">S/ {{ d.subtotal | number:'1.2-2' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    }
  `
})
export class Pedidos implements OnInit {
  pedidos: PedidoResponse[] = [];
  pedidosFiltrados: PedidoResponse[] = [];
  filtroEstado = '';
  pedidoSeleccionado: PedidoResponse | null = null;
  mensaje = ''; tipoMensaje = '';

  private estadosSiguientes: Record<string, string> = {
    'CREADO': 'CONFIRMADO', 'CONFIRMADO': 'EN_PREPARACION',
    'EN_PREPARACION': 'DESPACHADO', 'DESPACHADO': 'ENTREGADO'
  };

  constructor(private pedidoService: PedidoService) {}
  ngOnInit() { this.cargar(); }
  cargar() { this.pedidoService.listar().subscribe(data => { this.pedidos = data.reverse(); this.filtrar(); }); }
  filtrar() { this.pedidosFiltrados = this.filtroEstado ? this.pedidos.filter(p => p.estado === this.filtroEstado) : this.pedidos; }
  verDetalle(p: PedidoResponse) { this.pedidoService.obtenerPorId(p.id).subscribe(data => this.pedidoSeleccionado = data); }

  avanzarEstado(p: PedidoResponse) {
    const siguiente = this.estadosSiguientes[p.estado];
    if (!siguiente) return;
    if (confirm(`¿Cambiar estado a ${siguiente}?`)) {
      this.pedidoService.cambiarEstado(p.id, { nuevoEstado: siguiente }).subscribe({
        next: () => { this.mostrarMensaje(`Estado cambiado a ${siguiente}`, 'success'); this.cargar(); },
        error: (e) => this.mostrarMensaje(e.error?.mensaje || 'Error', 'danger')
      });
    }
  }

  cancelar(id: number) {
    if (confirm('¿Cancelar este pedido? El stock será devuelto al inventario.')) {
      this.pedidoService.cancelar(id).subscribe({
        next: () => { this.mostrarMensaje('Pedido cancelado', 'success'); this.cargar(); },
        error: (e) => this.mostrarMensaje(e.error?.mensaje || 'Error', 'danger')
      });
    }
  }

  getEstadoClass(estado: string): string {
    const map: Record<string, string> = {
      'CREADO': 'badge--primary', 'CONFIRMADO': 'badge--accent', 'EN_PREPARACION': 'badge--warning',
      'DESPACHADO': 'badge--success', 'ENTREGADO': 'badge--success', 'CANCELADO': 'badge--danger'
    };
    return map[estado] || 'badge--muted';
  }

  mostrarMensaje(msg: string, tipo: string) { this.mensaje = msg; this.tipoMensaje = tipo; setTimeout(() => this.mensaje = '', 3000); }
}
