import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoriaService } from '../../services/categoria.service';
import { Categoria } from '../../models/models';

@Component({
  selector: 'app-categorias',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar">
      <h1 class="topbar__title">Categorías</h1>
      <div class="topbar__actions">
        <button class="btn btn--primary" (click)="abrirModal()">+ Nueva Categoría</button>
      </div>
    </div>
    <div class="page-content">
      @if (mensaje) {
        <div class="alert" [ngClass]="tipoMensaje === 'success' ? 'alert--success' : 'alert--danger'">{{ mensaje }}</div>
      }
      <div class="card">
        <div class="card__body" style="padding:0">
          <table>
            <thead><tr><th>ID</th><th>Nombre</th><th>Descripción</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              @for (c of categorias; track c.id) {
                <tr>
                  <td style="color:var(--text-primary);font-weight:500">{{ c.id }}</td>
                  <td style="color:var(--primary-light);font-weight:600">{{ c.nombre }}</td>
                  <td>{{ c.descripcion || '—' }}</td>
                  <td><span class="badge" [ngClass]="c.activo ? 'badge--success' : 'badge--danger'">{{ c.activo ? 'Activa' : 'Inactiva' }}</span></td>
                  <td>
                    <button class="btn btn--outline btn--sm" (click)="editar(c)" style="margin-right:6px">✏️</button>
                    <button class="btn btn--danger btn--sm" (click)="eliminar(c.id!)">🗑️</button>
                  </td>
                </tr>
              }
              @empty {
                <tr><td colspan="5"><div class="empty-state"><div class="empty-icon">📁</div><h3>No hay categorías registradas</h3></div></td></tr>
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
            <h2>{{ editando ? 'Editar' : 'Nueva' }} Categoría</h2>
            <button class="close-btn" (click)="cerrarModal()">✕</button>
          </div>
          <div class="modal__body">
            <div class="form-group">
              <label>Nombre</label>
              <input [(ngModel)]="form.nombre" placeholder="Nombre de la categoría">
            </div>
            <div class="form-group">
              <label>Descripción</label>
              <textarea [(ngModel)]="form.descripcion" placeholder="Descripción"></textarea>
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
export class Categorias implements OnInit {
  categorias: Categoria[] = [];
  showModal = false;
  editando = false;
  editId = 0;
  mensaje = '';
  tipoMensaje = '';
  form: Categoria = { nombre: '', descripcion: '' };

  constructor(private categoriaService: CategoriaService) {}

  ngOnInit() { this.cargar(); }

  cargar() { this.categoriaService.listar().subscribe(data => this.categorias = data); }

  abrirModal() { this.form = { nombre: '', descripcion: '' }; this.editando = false; this.showModal = true; }

  editar(c: Categoria) { this.form = { ...c }; this.editando = true; this.editId = c.id!; this.showModal = true; }

  guardar() {
    const obs = this.editando ? this.categoriaService.actualizar(this.editId, this.form) : this.categoriaService.crear(this.form);
    obs.subscribe({
      next: () => { this.mostrarMensaje('Categoría guardada', 'success'); this.cerrarModal(); this.cargar(); },
      error: (e) => this.mostrarMensaje(e.error?.mensaje || 'Error', 'danger')
    });
  }

  eliminar(id: number) {
    if (confirm('¿Eliminar esta categoría?')) {
      this.categoriaService.eliminar(id).subscribe({
        next: () => { this.mostrarMensaje('Categoría eliminada', 'success'); this.cargar(); },
        error: () => this.mostrarMensaje('Error al eliminar', 'danger')
      });
    }
  }

  cerrarModal() { this.showModal = false; }
  mostrarMensaje(msg: string, tipo: string) { this.mensaje = msg; this.tipoMensaje = tipo; setTimeout(() => this.mensaje = '', 3000); }
}
