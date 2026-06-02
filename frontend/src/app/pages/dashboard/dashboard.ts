import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductoService } from '../../services/producto.service';
import { ClienteService } from '../../services/cliente.service';
import { InventarioService } from '../../services/inventario.service';
import { PedidoService } from '../../services/pedido.service';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink],
  template: `
    <div class="topbar">
      <h1 class="topbar__title">Dashboard</h1>
    </div>
    <div class="page-content">
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-card__icon stat-card__icon--primary">🏷️</div>
          <div class="stat-card__info">
            <h3>{{ totalProductos }}</h3>
            <p>Productos</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-card__icon stat-card__icon--accent">👤</div>
          <div class="stat-card__info">
            <h3>{{ totalClientes }}</h3>
            <p>Clientes</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-card__icon stat-card__icon--success">🛒</div>
          <div class="stat-card__info">
            <h3>{{ totalPedidos }}</h3>
            <p>Pedidos</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-card__icon stat-card__icon--warning">⚠️</div>
          <div class="stat-card__info">
            <h3>{{ totalStockBajo }}</h3>
            <p>Stock Bajo</p>
          </div>
        </div>
      </div>

      <div class="stats-grid" style="grid-template-columns: 1fr 1fr;">
        <div class="card">
          <div class="card__header">
            <h2>Últimos Pedidos</h2>
            <a routerLink="/pedidos" class="btn btn--outline btn--sm">Ver todos</a>
          </div>
          <div class="card__body" style="padding:0">
            <table>
              <thead>
                <tr>
                  <th>N° Pedido</th>
                  <th>Cliente</th>
                  <th>Total</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                @for (p of ultimosPedidos; track p.id) {
                  <tr>
                    <td style="color:var(--text-primary);font-weight:500">{{ p.numeroPedido }}</td>
                    <td>{{ p.clienteNombre }}</td>
                    <td>S/ {{ p.total | number:'1.2-2' }}</td>
                    <td><span class="badge" [ngClass]="getEstadoClass(p.estado)">{{ p.estado }}</span></td>
                  </tr>
                }
                @empty {
                  <tr><td colspan="4" style="text-align:center;padding:24px;color:var(--text-muted)">Sin pedidos aún</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card__header">
            <h2>Productos con Stock Bajo</h2>
            <a routerLink="/inventario" class="btn btn--outline btn--sm">Ver inventario</a>
          </div>
          <div class="card__body" style="padding:0">
            <table>
              <thead>
                <tr>
                  <th>Producto ID</th>
                  <th>Disponible</th>
                  <th>Mínimo</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                @for (s of stockBajoList; track s.id) {
                  <tr>
                    <td style="color:var(--text-primary);font-weight:500">#{{ s.productoId }}</td>
                    <td>{{ s.cantidadDisponible }}</td>
                    <td>{{ s.stockMinimo }}</td>
                    <td><span class="badge badge--danger">⚠ Bajo</span></td>
                  </tr>
                }
                @empty {
                  <tr><td colspan="4" style="text-align:center;padding:24px;color:var(--text-muted)">Todo el stock está OK ✅</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `
})
export class Dashboard implements OnInit {
  totalProductos = 0;
  totalClientes = 0;
  totalPedidos = 0;
  totalStockBajo = 0;
  ultimosPedidos: any[] = [];
  stockBajoList: any[] = [];

  constructor(
    private productoService: ProductoService,
    private clienteService: ClienteService,
    private pedidoService: PedidoService,
    private inventarioService: InventarioService
  ) {}

  ngOnInit() {
    this.productoService.listar().subscribe(data => this.totalProductos = data.length);
    this.clienteService.listar().subscribe(data => this.totalClientes = data.length);
    this.pedidoService.listar().subscribe(data => {
      this.totalPedidos = data.length;
      this.ultimosPedidos = data.slice(-5).reverse();
    });
    this.inventarioService.stockBajo().subscribe(data => {
      this.totalStockBajo = data.length;
      this.stockBajoList = data;
    });
  }

  getEstadoClass(estado: string): string {
    const map: Record<string, string> = {
      'CREADO': 'badge--primary', 'CONFIRMADO': 'badge--accent',
      'EN_PREPARACION': 'badge--warning', 'DESPACHADO': 'badge--success',
      'ENTREGADO': 'badge--success', 'CANCELADO': 'badge--danger'
    };
    return map[estado] || 'badge--muted';
  }
}
