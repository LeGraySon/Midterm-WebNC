import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
export class CartComponent {
  checkoutStatus = '';
  checkoutLoading = false;

  readonly vipDiscount = computed(() => {
    const isVip = this.auth.currentUser()?.role === 'customer'; // BE will apply
    return isVip ? Math.round(this.cart.totalAmount() * 0.05) : 0;
  });

  readonly finalAmount = computed(() =>
    this.cart.totalAmount() - this.vipDiscount()
  );

  constructor(
    public  cart: CartService,
    public  auth: AuthService,
    private router: Router
  ) {}

  checkout(): void {
    const user = this.auth.currentUser();
    if (!user) { this.router.navigate(['/login']); return; }
    if (this.cart.items().length === 0) {
      this.checkoutStatus = '⚠️ Giỏ hàng trống.';
      return;
    }
    this.checkoutLoading = true;
    this.checkoutStatus  = '';
    this.cart.checkout(user.id).subscribe({
      next: (res: any) => {
        this.checkoutLoading = false;
        this.checkoutStatus  = `✅ Thanh toán thành công! Mã đơn: ${res.order?._id ?? 'N/A'}`;
        this.cart.clear();
      },
      error: (err) => {
        this.checkoutLoading = false;
        this.checkoutStatus  = `❌ Lỗi: ${err?.error?.message ?? 'Thực hiện thất bại'}` ;
      }
    });
  }

  formatPrice(n: number): string {
    return n.toLocaleString('vi-VN') + ' ₫';
  }
}
