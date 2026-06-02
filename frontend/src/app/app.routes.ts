import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./pages/login/login').then(m => m.Login) },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.Dashboard), canActivate: [authGuard] },
  { path: 'productos', loadComponent: () => import('./pages/productos/productos').then(m => m.Productos), canActivate: [authGuard] },
  { path: 'categorias', loadComponent: () => import('./pages/categorias/categorias').then(m => m.Categorias), canActivate: [authGuard] },
  { path: 'inventario', loadComponent: () => import('./pages/inventario/inventario').then(m => m.Inventario), canActivate: [authGuard] },
  { path: 'pedidos', loadComponent: () => import('./pages/pedidos/pedidos').then(m => m.Pedidos), canActivate: [authGuard] },
  { path: 'pedidos/nuevo', loadComponent: () => import('./pages/pedidos/pedido-form/pedido-form').then(m => m.PedidoForm), canActivate: [authGuard] },
  { path: 'clientes', loadComponent: () => import('./pages/clientes/clientes').then(m => m.Clientes), canActivate: [authGuard] },
  { path: '**', redirectTo: 'dashboard' }
];
