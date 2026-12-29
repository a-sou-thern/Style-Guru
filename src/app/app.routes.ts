import { Routes } from '@angular/router';
import { OverviewPage } from './pages/overview';
import { FoundationsPage } from './pages/foundations';
import { ShopHomePage } from './shop/shop-home';
import { ProductListPage } from './shop/product-list';
import { ProductDetailPage } from './shop/product-detail';
import { BagPage } from './shop/bag';
import { CheckoutPage } from './shop/checkout';

// The catalogue, dashboard and report load when opened, because the charts are not needed elsewhere.
export const routes: Routes = [
  { path: '', component: OverviewPage, title: 'Style-Guru' },
  { path: 'foundations', component: FoundationsPage, title: 'Foundations | Style-Guru' },
  {
    path: 'components',
    loadComponent: () => import('./pages/components').then((m) => m.ComponentsPage),
    title: 'Components | Style-Guru',
    data: { page: 'components' },
  },
  {
    path: 'charts',
    loadComponent: () => import('./pages/components').then((m) => m.ComponentsPage),
    title: 'Charts | Style-Guru',
    data: { page: 'charts' },
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard').then((m) => m.DashboardPage),
    title: 'Example dashboard | Style-Guru',
  },
  {
    path: 'report',
    loadComponent: () => import('./pages/report').then((m) => m.ReportPage),
    title: 'Example report | Style-Guru',
  },
  { path: 'shop', component: ShopHomePage, title: 'Example shop | Style-Guru' },
  { path: 'shop/products', component: ProductListPage, title: 'Products | Style-Guru' },
  { path: 'shop/products/:id', component: ProductDetailPage, title: 'Product | Style-Guru' },
  { path: 'shop/bag', component: BagPage, title: 'Bag | Style-Guru' },
  { path: 'shop/checkout', component: CheckoutPage, title: 'Checkout | Style-Guru' },
  { path: '**', redirectTo: '' },
];
