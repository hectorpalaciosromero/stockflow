import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InventarioService } from '../../services/inventario.service';
import { StockResponse, StockInicializarRequest, StockRequest, MovimientoStock } from '../../models/models';

@Component({
  selector: 'app-inventario',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar">
      <h1 class="topbar__title">Inventario</h1>
      <div class="topbar__actions">
        <button class="btn btn--outline" (click)="showInitModal = true" style="margin-right:8px">📦 Inicializar Stock</button>
        <button class="btn btn--success" (click)="showEntradaModal = true" style="margin-right:8px">📥 Entrada</button>
        <button class="btn btn--danger" (click)="showSalidaModal = true">📤 Salida</button>
      </div>
    </div>
    <div class="page-content">
      @if (mensaje) {
        <div class="alert" [ngClass]="tipoMensaje === 'success' ? 'alert--success' : 'alert--danger'">{{ mensaje }}</div>
      }

      <div class="card">
        <div class="card__header"><h2>Stock Actual</h2></div>
        <div class="card__body" style="padding:0">
          <table>
            <thead><tr><th>Producto ID</th><th>Disponible</th><th>Reservada</th><th>Mínimo</th><th>Ubicación</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              @for (s of stocks; track s.id) {
                <tr>
                  <td style="color:var(--text-primary);font-weight:600">#{{ s.productoId }}</td>
                  <td style="font-weight:700" [style.color]="s.stockBajo ? 'var(--danger)' : 'var(--success)'">{{ s.cantidadDisponible }}</td>
                  <td>{{ s.cantidadReservada }}</td>
                  <td>{{ s.stockMinimo }}</td>
                  <td>{{ s.ubicacionAlmacen || '—' }}</td>
                  <td>
                    <span class="badge" [ngClass]="s.stockBajo ? 'badge--danger' : 'badge--success'">
                      {{ s.stockBajo ? '⚠ Bajo' : '✅ OK' }}
                    </span>
                  </td>
                  <td><button class="btn btn--outline btn--sm" (click)="verMovimientos(s.productoId)">📋 Movimientos</button></td>
                </tr>
              }
              @empty {
                <tr><td colspan="7"><div class="empty-state"><div class="empty-icon">📊</div><h3>No hay stock registrado</h3></div></td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      @if (movimientos.length > 0) {
        <div class="card" style="margin-top:24px">
          <div class="card__header"><h2>Movimientos - Producto #{{ movProductoId }}</h2>
            <button class="btn btn--outline btn--sm" (click)="movimientos = []">✕ Cerrar</button>
          </div>
          <div class="card__body" style="padding:0">
            <table>
              <thead><tr><th>Tipo</th><th>Cantidad</th><th>Motivo</th><th>Fecha</th></tr></thead>
              <tbody>
                @for (m of movimientos; track m.id) {
                  <tr>
                    <td><span class="badge" [ngClass]="m.tipoMovimiento === 'ENTRADA' ? 'badge--success' : m.tipoMovimiento === 'SALIDA' ? 'badge--danger' : 'badge--warning'">{{ m.tipoMovimiento }}</span></td>
                    <td style="font-weight:600">{{ m.cantidad }}</td>
                    <td>{{ m.motivo || '—' }}</td>
                    <td>{{ m.fecha | date:'dd/MM/yyyy HH:mm' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>


    @if (showInitModal) {
      <div class="modal-overlay" (click)="showInitModal = false">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal__header"><h2>Inicializar Stock</h2><button class="close-btn" (click)="showInitModal = false">✕</button></div>
          <div class="modal__body">
            <div class="form-group"><label>Producto ID</label><input type="number" [(ngModel)]="initForm.productoId" placeholder="ID del producto"></div>
            <div class="form-row">
              <div class="form-group"><label>Cantidad Inicial</label><input type="number" [(ngModel)]="initForm.cantidadInicial" placeholder="0"></div>
              <div class="form-group"><label>Stock Mínimo</label><input type="number" [(ngModel)]="initForm.stockMinimo" placeholder="10"></div>
            </div>
            <div class="form-group"><label>Ubicación Almacén</label><input [(ngModel)]="initForm.ubicacionAlmacen" placeholder="Ej: Estante A-1"></div>
          </div>
          <div class="modal__footer">
            <button class="btn btn--outline" (click)="showInitModal = false">Cancelar</button>
            <button class="btn btn--primary" (click)="inicializar()">Inicializar</button>
          </div>
        </div>
      </div>
    }


    @if (showEntradaModal) {
      <div class="modal-overlay" (click)="showEntradaModal = false">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal__header"><h2>📥 Registrar Entrada</h2><button class="close-btn" (click)="showEntradaModal = false">✕</button></div>
          <div class="modal__body">
            <div class="form-group"><label>Producto ID</label><input type="number" [(ngModel)]="movForm.productoId"></div>
            <div class="form-group"><label>Cantidad</label><input type="number" [(ngModel)]="movForm.cantidad"></div>
            <div class="form-group"><label>Motivo</label><input [(ngModel)]="movForm.motivo" placeholder="Motivo de la entrada"></div>
          </div>
          <div class="modal__footer">
            <button class="btn btn--outline" (click)="showEntradaModal = false">Cancelar</button>
            <button class="btn btn--success" (click)="registrarEntrada()">Registrar Entrada</button>
          </div>
        </div>
      </div>
    }


    @if (showSalidaModal) {
      <div class="modal-overlay" (click)="showSalidaModal = false">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal__header"><h2>📤 Registrar Salida</h2><button class="close-btn" (click)="showSalidaModal = false">✕</button></div>
          <div class="modal__body">
            <div class="form-group"><label>Producto ID</label><input type="number" [(ngModel)]="movForm.productoId"></div>
            <div class="form-group"><label>Cantidad</label><input type="number" [(ngModel)]="movForm.cantidad"></div>
            <div class="form-group"><label>Motivo</label><input [(ngModel)]="movForm.motivo" placeholder="Motivo de la salida"></div>
          </div>
          <div class="modal__footer">
            <button class="btn btn--outline" (click)="showSalidaModal = false">Cancelar</button>
            <button class="btn btn--danger" (click)="registrarSalida()">Registrar Salida</button>
          </div>
        </div>
      </div>
    }
  `
})
export class Inventario implements OnInit {
  stocks: StockResponse[] = [];
  movimientos: MovimientoStock[] = [];
  movProductoId = 0;
  showInitModal = false; showEntradaModal = false; showSalidaModal = false;
  mensaje = ''; tipoMensaje = '';
  initForm: StockInicializarRequest = { productoId: 0, cantidadInicial: 0, stockMinimo: 10, ubicacionAlmacen: '' };
  movForm: StockRequest = { productoId: 0, cantidad: 0, motivo: '' };

  constructor(private inventarioService: InventarioService) {}
  ngOnInit() { this.cargar(); }
  cargar() { this.inventarioService.listar().subscribe(data => this.stocks = data); }

  inicializar() {
    this.inventarioService.inicializar(this.initForm).subscribe({
      next: () => { this.mostrarMensaje('Stock inicializado', 'success'); this.showInitModal = false; this.cargar(); },
      error: (e) => this.mostrarMensaje(e.error?.mensaje || 'Error', 'danger')
    });
  }

  registrarEntrada() {
    this.inventarioService.registrarEntrada(this.movForm).subscribe({
      next: () => { this.mostrarMensaje('Entrada registrada', 'success'); this.showEntradaModal = false; this.cargar(); this.resetMovForm(); },
      error: (e) => this.mostrarMensaje(e.error?.mensaje || 'Error', 'danger')
    });
  }

  registrarSalida() {
    this.inventarioService.registrarSalida(this.movForm).subscribe({
      next: () => { this.mostrarMensaje('Salida registrada', 'success'); this.showSalidaModal = false; this.cargar(); this.resetMovForm(); },
      error: (e) => this.mostrarMensaje(e.error?.mensaje || 'Error', 'danger')
    });
  }

  verMovimientos(productoId: number) {
    this.movProductoId = productoId;
    this.inventarioService.movimientos(productoId).subscribe(data => this.movimientos = data);
  }

  resetMovForm() { this.movForm = { productoId: 0, cantidad: 0, motivo: '' }; }
  mostrarMensaje(msg: string, tipo: string) { this.mensaje = msg; this.tipoMensaje = tipo; setTimeout(() => this.mensaje = '', 3000); }
}
