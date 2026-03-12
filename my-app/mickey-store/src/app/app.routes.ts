import { Routes } from '@angular/router';
import { ShoppingComponent } from './components/shopping/shopping.component';
import { CartComponent }     from './components/cart/cart.component';
import { RevenueComponent }  from './components/revenue/revenue.component';
import { VipComponent }      from './components/vip/vip.component';
import { authGuard, employeeGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '',         redirectTo: 'shopping', pathMatch: 'full' },
  { path: 'shopping', component: ShoppingComponent },
  { path: 'cart',     component: CartComponent,    canActivate: [authGuard] },
  { path: 'revenue',  component: RevenueComponent, canActivate: [authGuard, employeeGuard] },
  { path: 'vip',      component: VipComponent,     canActivate: [authGuard, employeeGuard] },
  { path: '**',       redirectTo: 'shopping' },
];

