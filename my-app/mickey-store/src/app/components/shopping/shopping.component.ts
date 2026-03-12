import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-shopping',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './shopping.component.html',
  styleUrl: './shopping.component.css'
})
export class ShoppingComponent implements OnInit {
  products   = signal<any[]>([]);
  categories = signal<any[]>([]);
  loading    = signal(false);
  error      = signal('');

  // filters
  filterName       = '';
  filterModel      = '';
  filterMadeBy     = '';
  filterMinPrice   = '';
  filterMaxPrice   = '';
  filterCategoryId = '';

  addedMap: Record<string, boolean> = {};

  constructor(private api: ApiService, public cart: CartService) {}

  ngOnInit(): void {
    this.api.getCategories().subscribe({
      next: (res) => this.categories.set(Array.isArray(res) ? res : (res as any).data ?? []),
      error: () => {}
    });
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.getProducts().subscribe({
      next: (res) => {
        this.products.set(res.data ?? res);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('⚠️ Không thể tải sản phẩm. Kiểm tra Backend.');
        this.loading.set(false);
      }
    });
  }

  search(): void {
    this.loading.set(true);
    this.api.getProducts({
      name:       this.filterName       || undefined,
      model:      this.filterModel      || undefined,
      madeBy:     this.filterMadeBy     || undefined,
      minPrice:   this.filterMinPrice   ? Number(this.filterMinPrice) : undefined,
      maxPrice:   this.filterMaxPrice   ? Number(this.filterMaxPrice) : undefined,
      category:   this.filterCategoryId || undefined,
    }).subscribe({
      next: (res) => { this.products.set(res.data ?? res); this.loading.set(false); },
      error: () => { this.loading.set(false); }
    });
  }

  reset(): void {
    this.filterName = this.filterModel = this.filterMadeBy =
    this.filterMinPrice = this.filterMaxPrice = this.filterCategoryId = '';
    this.load();
  }

  addToCart(p: any): void {
    this.cart.add({
      productId: p._id,
      name:      p.name,
      model:     p.model,
      madeBy:    p.madeBy,
      unitPrice: p.price,
      imageUrl:  p.imageUrl,
    });
    this.addedMap[p._id] = true;
    setTimeout(() => { this.addedMap[p._id] = false; }, 1200);
  }

  qtyInCart(id: string): number {
    return this.cart.items().find((i: any) => i.productId === id)?.quantity ?? 0;
  }

  formatPrice(n: number): string {
    return n.toLocaleString('vi-VN') + ' ₫';
  }
}
