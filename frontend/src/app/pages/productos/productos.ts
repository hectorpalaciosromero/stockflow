import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductoService } from '../../services/producto.service';
import { CategoriaService } from '../../services/categoria.service';
import { ProductoResponse, ProductoRequest, Categoria } from '../../models/models';

@Component({
  selector: 'app-productos',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar">
      <h1 class="topbar__title">Productos</h1>
      <div class="topbar__actions">
        <button class="btn btn--primary" (click)="abrirModal()">+ Nuevo Producto</button>
      </div>
    </div>
    <div class="page-content">
      @if (mensaje) {
        <div class="alert" [ngClass]="tipoMensaje === 'success' ? 'alert--success' : 'alert--danger'">
          {{ mensaje }}
        </div>
      }

      <div class="card">
        <div class="card__body" style="padding:0">
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (p of productos; track p.id) {
                <tr>
                  <td style="color:var(--accent);font-weight:600">{{ p.codigoSku }}</td>
                  <td style="color:var(--text-primary);font-weight:500">{{ p.nombre }}</td>
                  <td>{{ p.categoriaNombre || 'Sin categoría' }}</td>
                  <td style="color:var(--success);font-weight:600">S/ {{ p.precio | number:'1.2-2' }}</td>
                  <td><span class="badge" [ngClass]="p.activo ? 'badge--success' : 'badge--danger'">{{ p.activo ? 'Activo' : 'Inactivo' }}</span></td>
                  <td>
                    <button class="btn btn--outline btn--sm" (click)="editar(p)" style="margin-right:6px">✏️</button>
                    <button class="btn btn--danger btn--sm" (click)="eliminar(p.id)">🗑️</button>
                  </td>
                </tr>
              }
              @empty {
                <tr><td colspan="6"><div class="empty-state"><div class="empty-icon">🏷️</div><h3>No hay productos registrados</h3></div></td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>


    @if (showModal) {
      <div class="modal-overlay" (click)="cerrarModal()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal__header">
            <h2>{{ editando ? 'Editar' : 'Nuevo' }} Producto</h2>
            <button class="close-btn" (click)="cerrarModal()">✕</button>
          </div>
          <div class="modal__body">
            <div class="form-row">
              <div class="form-group">
                <label>Código SKU</label>
                <input [(ngModel)]="form.codigoSku" placeholder="Ej: ELEC-001" [disabled]="editando">
              </div>
              <div class="form-group">
                <label>Categoría</label>
                <select [(ngModel)]="form.categoriaId">
                  <option [ngValue]="undefined">Sin categoría</option>
                  @for (c of categorias; track c.id) {
                    <option [ngValue]="c.id">{{ c.nombre }}</option>
                  }
                </select>
              </div>
            </div>
            <div class="form-group">
              <label>Nombre</label>
              <input [(ngModel)]="form.nombre" placeholder="Nombre del producto">
            </div>
            <div class="form-group">
              <label>Descripción</label>
              <textarea [(ngModel)]="form.descripcion" placeholder="Descripción del producto"></textarea>
            </div>
            <div class="form-group">
              <label>Precio (S/)</label>
              <input type="number" [(ngModel)]="form.precio" placeholder="0.00" step="0.01">
            </div>
          </div>
          <div class="modal__footer">
            <button class="btn btn--outline" (click)="cerrarModal()">Cancelar</button>
            <button class="btn btn--primary" (click)="guardar()">{{ editando ? 'Actualizar' : 'Crear' }}</button>
          </div>
        </div>
      </div>
    }
  `
})
export class Productos implements OnInit {
  productos: ProductoResponse[] = [];
  categorias: Categoria[] = [];
  showModal = false;
  editando = false;
  editId = 0;
  mensaje = '';
  tipoMensaje = '';
  form: ProductoRequest = { codigoSku: '', nombre: '', descripcion: '', precio: 0, categoriaId: undefined };

  constructor(private productoService: ProductoService, private categoriaService: CategoriaService) {}

  ngOnInit() { this.cargar(); }

  cargar() {
    this.productoService.listar().subscribe(data => this.productos = data);
    this.categoriaService.listar().subscribe(data => this.categorias = data);
  }

  abrirModal() {
    this.form = { codigoSku: '', nombre: '', descripcion: '', precio: 0, categoriaId: undefined };
    this.editando = false;
    this.showModal = true;
  }

  editar(p: ProductoResponse) {
    this.form = { codigoSku: p.codigoSku, nombre: p.nombre, descripcion: p.descripcion, precio: p.precio, categoriaId: p.categoriaId };
    this.editando = true;
    this.editId = p.id;
    this.showModal = true;
  }

  guardar() {
    const obs = this.editando
      ? this.productoService.actualizar(this.editId, this.form)
      : this.productoService.crear(this.form);
    obs.subscribe({
      next: () => { this.mostrarMensaje('Producto guardado exitosamente', 'success'); this.cerrarModal(); this.cargar(); },
      error: (e) => this.mostrarMensaje(e.error?.mensaje || 'Error al guardar', 'danger')
    });
  }

  eliminar(id: number) {
    if (confirm('¿Estás seguro de eliminar este producto?')) {
      this.productoService.eliminar(id).subscribe({
        next: () => { this.mostrarMensaje('Producto eliminado', 'success'); this.cargar(); },
        error: () => this.mostrarMensaje('Error al eliminar', 'danger')
      });
    }
  }

  cerrarModal() { this.showModal = false; }

  mostrarMensaje(msg: string, tipo: string) {
    this.mensaje = msg; this.tipoMensaje = tipo;
    setTimeout(() => this.mensaje = '', 3000);
  }
}
