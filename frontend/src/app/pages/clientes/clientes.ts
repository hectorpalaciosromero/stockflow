import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClienteService } from '../../services/cliente.service';
import { ClienteResponse, ClienteRequest } from '../../models/models';

@Component({
  selector: 'app-clientes',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="topbar">
      <h1 class="topbar__title">Clientes</h1>
      <div class="topbar__actions">
        <button class="btn btn--primary" (click)="abrirModal()">+ Nuevo Cliente</button>
      </div>
    </div>
    <div class="page-content">
      @if (mensaje) {
        <div class="alert" [ngClass]="tipoMensaje === 'success' ? 'alert--success' : 'alert--danger'">{{ mensaje }}</div>
      }
      <div class="card">
        <div class="card__body" style="padding:0">
          <table>
            <thead><tr><th>RUC/DNI</th><th>Nombre</th><th>Email</th><th>Teléfono</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              @for (c of clientes; track c.id) {
                <tr>
                  <td style="color:var(--accent);font-weight:600">{{ c.rucDni }}</td>
                  <td style="color:var(--text-primary);font-weight:500">{{ c.nombre }} {{ c.apellido }}</td>
                  <td>{{ c.email || '—' }}</td>
                  <td>{{ c.telefono || '—' }}</td>
                  <td><span class="badge" [ngClass]="c.activo ? 'badge--success' : 'badge--danger'">{{ c.activo ? 'Activo' : 'Inactivo' }}</span></td>
                  <td>
                    <button class="btn btn--outline btn--sm" (click)="editar(c)" style="margin-right:6px">✏️</button>
                    <button class="btn btn--danger btn--sm" (click)="eliminar(c.id)">🗑️</button>
                  </td>
                </tr>
              }
              @empty {
                <tr><td colspan="6"><div class="empty-state"><div class="empty-icon">👤</div><h3>No hay clientes registrados</h3></div></td></tr>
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
            <h2>{{ editando ? 'Editar' : 'Nuevo' }} Cliente</h2>
            <button class="close-btn" (click)="cerrarModal()">✕</button>
          </div>
          <div class="modal__body">
            <div class="form-row">
              <div class="form-group"><label>Nombre</label><input [(ngModel)]="form.nombre" placeholder="Nombre"></div>
              <div class="form-group"><label>Apellido</label><input [(ngModel)]="form.apellido" placeholder="Apellido"></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>RUC / DNI</label><input [(ngModel)]="form.rucDni" placeholder="12345678" [disabled]="editando"></div>
              <div class="form-group"><label>Teléfono</label><input [(ngModel)]="form.telefono" placeholder="999888777"></div>
            </div>
            <div class="form-group"><label>Email</label><input type="email" [(ngModel)]="form.email" placeholder="email@ejemplo.com"></div>
            <div class="form-group"><label>Dirección</label><textarea [(ngModel)]="form.direccion" placeholder="Dirección completa"></textarea></div>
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
export class Clientes implements OnInit {
  clientes: ClienteResponse[] = [];
  showModal = false; editando = false; editId = 0; mensaje = ''; tipoMensaje = '';
  form: ClienteRequest = { nombre: '', apellido: '', email: '', telefono: '', direccion: '', rucDni: '' };

  constructor(private clienteService: ClienteService) {}
  ngOnInit() { this.cargar(); }
  cargar() { this.clienteService.listar().subscribe(data => this.clientes = data); }
  abrirModal() { this.form = { nombre: '', apellido: '', email: '', telefono: '', direccion: '', rucDni: '' }; this.editando = false; this.showModal = true; }
  editar(c: ClienteResponse) { this.form = { nombre: c.nombre, apellido: c.apellido, email: c.email, telefono: c.telefono, direccion: c.direccion, rucDni: c.rucDni }; this.editando = true; this.editId = c.id; this.showModal = true; }
  guardar() {
    const obs = this.editando ? this.clienteService.actualizar(this.editId, this.form) : this.clienteService.crear(this.form);
    obs.subscribe({ next: () => { this.mostrarMensaje('Cliente guardado', 'success'); this.cerrarModal(); this.cargar(); }, error: (e) => this.mostrarMensaje(e.error?.mensaje || 'Error', 'danger') });
  }
  eliminar(id: number) { if (confirm('¿Eliminar este cliente?')) { this.clienteService.eliminar(id).subscribe({ next: () => { this.mostrarMensaje('Cliente eliminado', 'success'); this.cargar(); }, error: () => this.mostrarMensaje('Error', 'danger') }); } }
  cerrarModal() { this.showModal = false; }
  mostrarMensaje(msg: string, tipo: string) { this.mensaje = msg; this.tipoMensaje = tipo; setTimeout(() => this.mensaje = '', 3000); }
}
