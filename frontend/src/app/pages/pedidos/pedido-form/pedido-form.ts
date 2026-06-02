import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PedidoService } from '../../../services/pedido.service';
import { ProductoService } from '../../../services/producto.service';
import { ClienteService } from '../../../services/cliente.service';
import { ProductoResponse, ClienteResponse, DetallePedidoRequest, PedidoRequest } from '../../../models/models';

@Component({
  selector: 'app-pedido-form',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar">
      <h1 class="topbar__title">Nuevo Pedido</h1>
    </div>
    <div class="page-content">
      @if (mensaje) {
        <div class="alert" [ngClass]="tipoMensaje === 'success' ? 'alert--success' : 'alert--danger'">{{ mensaje }}</div>
      }

      <div style="display:grid;grid-template-columns:1fr 380px;gap:24px;">

        <div class="card">
          <div class="card__header"><h2>Datos del Pedido</h2></div>
          <div class="card__body">
            <div class="form-group">
              <label>Cliente</label>
              <select [(ngModel)]="clienteId">
                <option [ngValue]="0">Seleccione un cliente...</option>
                @for (c of clientes; track c.id) {
                  <option [ngValue]="c.id">{{ c.nombre }} {{ c.apellido }} ({{ c.rucDni }})</option>
                }
              </select>
            </div>
            <div class="form-group">
              <label>Observaciones</label>
              <textarea [(ngModel)]="observaciones" placeholder="Observaciones opcionales"></textarea>
            </div>

            <h3 style="font-size:14px;font-weight:600;margin-bottom:12px;color:var(--text-primary)">Agregar Productos</h3>
            <div style="display:grid;grid-template-columns:1fr 100px auto;gap:12px;align-items:end;margin-bottom:20px">
              <div class="form-group" style="margin-bottom:0">
                <label>Producto</label>
                <select [(ngModel)]="productoSeleccionado">
                  <option [ngValue]="0">Seleccione...</option>
                  @for (p of productos; track p.id) {
                    <option [ngValue]="p.id">{{ p.nombre }} - S/{{ p.precio | number:'1.2-2' }}</option>
                  }
                </select>
              </div>
              <div class="form-group" style="margin-bottom:0">
                <label>Cantidad</label>
                <input type="number" [(ngModel)]="cantidadProducto" min="1" placeholder="1">
              </div>
              <button class="btn btn--primary" (click)="agregarProducto()" style="margin-bottom:0;height:42px">+ Agregar</button>
            </div>


            @if (detalles.length > 0) {
              <table>
                <thead><tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th><th></th></tr></thead>
                <tbody>
                  @for (d of detalles; track d.productoId; let i = $index) {
                    <tr>
                      <td style="color:var(--text-primary);font-weight:500">{{ getProductoNombre(d.productoId) }}</td>
                      <td>{{ d.cantidad }}</td>
                      <td>S/ {{ getProductoPrecio(d.productoId) | number:'1.2-2' }}</td>
                      <td style="color:var(--success);font-weight:600">S/ {{ (getProductoPrecio(d.productoId) * d.cantidad) | number:'1.2-2' }}</td>
                      <td><button class="btn btn--danger btn--sm" (click)="quitarProducto(i)">✕</button></td>
                    </tr>
                  }
                </tbody>
              </table>
            }
          </div>
        </div>


        <div>
          <div class="card" style="position:sticky;top:80px">
            <div class="card__header"><h2>Resumen del Pedido</h2></div>
            <div class="card__body">
              <div style="margin-bottom:16px">
                <div style="display:flex;justify-content:space-between;margin-bottom:8px;color:var(--text-secondary)">
                  <span>Productos:</span><span>{{ detalles.length }}</span>
                </div>
                <div style="display:flex;justify-content:space-between;margin-bottom:8px;color:var(--text-secondary)">
                  <span>Items totales:</span><span>{{ totalItems }}</span>
                </div>
                <div style="border-top:1px solid var(--border);padding-top:12px;margin-top:12px;display:flex;justify-content:space-between">
                  <span style="font-weight:600;font-size:16px">Total:</span>
                  <span style="font-weight:700;font-size:20px;color:var(--success)">S/ {{ totalPedido | number:'1.2-2' }}</span>
                </div>
              </div>
              <button class="btn btn--primary" style="width:100%;justify-content:center" (click)="crearPedido()" [disabled]="detalles.length === 0 || clienteId === 0">
                🛒 Crear Pedido
              </button>
              <button class="btn btn--outline" style="width:100%;justify-content:center;margin-top:8px" (click)="volver()">
                ← Volver
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class PedidoForm implements OnInit {
  productos: ProductoResponse[] = [];
  clientes: ClienteResponse[] = [];
  detalles: DetallePedidoRequest[] = [];
  clienteId = 0;
  observaciones = '';
  productoSeleccionado = 0;
  cantidadProducto = 1;
  mensaje = ''; tipoMensaje = '';

  constructor(
    private pedidoService: PedidoService,
    private productoService: ProductoService,
    private clienteService: ClienteService,
    private router: Router
  ) {}

  ngOnInit() {
    this.productoService.listar().subscribe(data => this.productos = data);
    this.clienteService.listar().subscribe(data => this.clientes = data);
  }

  agregarProducto() {
    if (this.productoSeleccionado === 0 || this.cantidadProducto < 1) return;
    const existente = this.detalles.find(d => d.productoId === this.productoSeleccionado);
    if (existente) {
      existente.cantidad += this.cantidadProducto;
    } else {
      this.detalles.push({ productoId: this.productoSeleccionado, cantidad: this.cantidadProducto });
    }
    this.productoSeleccionado = 0;
    this.cantidadProducto = 1;
  }

  quitarProducto(index: number) { this.detalles.splice(index, 1); }

  getProductoNombre(id: number): string { return this.productos.find(p => p.id === id)?.nombre || ''; }
  getProductoPrecio(id: number): number { return this.productos.find(p => p.id === id)?.precio || 0; }

  get totalItems(): number { return this.detalles.reduce((sum, d) => sum + d.cantidad, 0); }
  get totalPedido(): number { return this.detalles.reduce((sum, d) => sum + (this.getProductoPrecio(d.productoId) * d.cantidad), 0); }

  crearPedido() {
    const pedido: PedidoRequest = { clienteId: this.clienteId, observaciones: this.observaciones, detalles: this.detalles };
    this.pedidoService.crear(pedido).subscribe({
      next: (res) => {
        this.mostrarMensaje(`Pedido ${res.numeroPedido} creado exitosamente`, 'success');
        setTimeout(() => this.router.navigate(['/pedidos']), 1500);
      },
      error: (e) => this.mostrarMensaje(e.error?.mensaje || 'Error al crear el pedido', 'danger')
    });
  }

  volver() { this.router.navigate(['/pedidos']); }
  mostrarMensaje(msg: string, tipo: string) { this.mensaje = msg; this.tipoMensaje = tipo; setTimeout(() => this.mensaje = '', 4000); }
}
