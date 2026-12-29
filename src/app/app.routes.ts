import { inject } from '@angular/core';
import { type CanActivateFn, Router, Routes } from '@angular/router';
import type { CataloguePage } from './data/catalogue';
import { OverviewPage } from './pages/overview';
import { FoundationsPage } from './pages/foundations';
import { ShopHomePage } from './shop/shop-home';
import { ProductListPage } from './shop/product-list';
import { ProductDetailPage } from './shop/product-detail';
import { BagPage } from './shop/bag';
import { CheckoutPage } from './shop/checkout';

/** Sends old links to an example on to the page it is on now. */
const redirect: CanActivateFn = async (route) => {
  const router = inject(Router);
  const { redirectFor } = await import('./data/catalogue');
  return redirectFor(route, router);
};

/** A gallery, and a page for each of its groups. */
const catalogue = (page: CataloguePage, title: string): Routes => [
  {
    path: page,
    loadComponent: () => import('./pages/catalogue').then((m) => m.CataloguePageView),
    canActivate: [redirect],
    title: `${title} | Style-Guru`,
    data: { page },
  },
  {
    path: `${page}/:group`,
    loadComponent: () => import('./pages/catalogue-group').then((m) => m.CatalogueGroupPage),
    canActivate: [redirect],
    // over-time becomes "Over time".
    title: ({ params }) => {
      const name = String(params['group']).replaceAll('-', ' ');
      return `${name.charAt(0).toUpperCase()}${name.slice(1)} | ${title} | Style-Guru`;
    },
    data: { page },
  },
];

// The catalogue, dashboard and report load when opened, because the charts are not needed elsewhere.
export const routes: Routes = [
  { path: '', component: OverviewPage, title: 'Style-Guru' },
  { path: 'foundations', component: FoundationsPage, title: 'Foundations | Style-Guru' },
  ...catalogue('components', 'Components'),
  ...catalogue('shop-components', 'Shop'),
  ...catalogue('content', 'Content'),
  ...catalogue('charts', 'Charts'),
  {
    path: 'examples',
    loadComponent: () => import('./pages/examples').then((m) => m.ExamplesPage),
    title: 'Examples | Style-Guru',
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
