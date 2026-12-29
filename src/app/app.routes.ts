import { Routes } from '@angular/router';
import { OverviewPage } from './pages/overview';
import { FoundationsPage } from './pages/foundations';
import { ComponentsPage } from './pages/components';
import { DashboardPage } from './pages/dashboard';
import { ReportPage } from './pages/report';
import { ShopHomePage } from './shop/shop-home';
import { ProductListPage } from './shop/product-list';
import { ProductDetailPage } from './shop/product-detail';
import { BagPage } from './shop/bag';
import { CheckoutPage } from './shop/checkout';

export const routes: Routes = [
  { path: '', component: OverviewPage, title: 'Style-Guru' },
  { path: 'foundations', component: FoundationsPage, title: 'Foundations | Style-Guru' },
  { path: 'components', component: ComponentsPage, title: 'Components | Style-Guru' },
  { path: 'dashboard', component: DashboardPage, title: 'Example dashboard | Style-Guru' },
  { path: 'report', component: ReportPage, title: 'Example report | Style-Guru' },
  { path: 'shop', component: ShopHomePage, title: 'Example shop | Style-Guru' },
  { path: 'shop/products', component: ProductListPage, title: 'Products | Style-Guru' },
  { path: 'shop/products/:id', component: ProductDetailPage, title: 'Product | Style-Guru' },
  { path: 'shop/bag', component: BagPage, title: 'Bag | Style-Guru' },
  { path: 'shop/checkout', component: CheckoutPage, title: 'Checkout | Style-Guru' },
  { path: '**', redirectTo: '' },
];
