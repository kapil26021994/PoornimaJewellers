import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', loadComponent: () => import('./pages/dashboard').then(m => m.Dashboard) },
  { path: 'inventory', loadComponent: () => import('./pages/inventory').then(m => m.Inventory) },
  { path: 'sales', loadComponent: () => import('./pages/sales').then(m => m.Sales) },
  { path: 'customers', loadComponent: () => import('./pages/customers').then(m => m.Customers) },
  { path: 'more', loadComponent: () => import('./pages/more').then(m => m.More) },
  { path: 'catalog', loadComponent: () => import('./pages/catalog').then(m => m.ProductCatalog) },
  { path: 'girwa', loadComponent: () => import('./pages/girwa').then(m => m.Girwa) },
  { path: 'item-category', loadComponent: () => import('./pages/item-category').then(m => m.ItemCategoryPage) },
  { path: 'purchases', loadComponent: () => import('./pages/purchases').then(m => m.Purchases) },
  { path: 'suppliers', loadComponent: () => import('./pages/suppliers').then(m => m.Suppliers) },
  { path: 'expenses', loadComponent: () => import('./pages/expenses').then(m => m.Expenses) },
  { path: 'reports', loadComponent: () => import('./pages/reports').then(m => m.Reports) },
  { path: 'settings', loadComponent: () => import('./pages/settings').then(m => m.Settings) },
  { path: '**', redirectTo: 'dashboard' }
];
