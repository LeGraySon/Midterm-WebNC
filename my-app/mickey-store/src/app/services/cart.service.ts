import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface CartItem {
  productId: string;
  name: string;
  model: string;
  madeBy: string;
  unitPrice: number;
  quantity: number;
  imageUrl?: string;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly API = 'http://localhost:3000/api';

  private _items = signal<CartItem[]>([]);

  readonly items       = this._items.asReadonly();
  readonly totalQty    = computed(() => this._items().reduce((s, i) => s + i.quantity, 0));
  readonly totalAmount = computed(() => this._items().reduce((s, i) => s + i.unitPrice * i.quantity, 0));

  constructor(private http: HttpClient) {}

  add(product: Omit<CartItem, 'quantity'>): void {
    this._items.update(items => {
      const idx = items.findIndex(i => i.productId === product.productId);
      if (idx >= 0) {
        const copy = [...items];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + 1 };
        return copy;
      }
      return [...items, { ...product, quantity: 1 }];
    });
  }

  increment(productId: string): void {
    this._items.update(items =>
      items.map(i => i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i)
    );
  }

  decrement(productId: string): void {
    this._items.update(items => {
      const item = items.find(i => i.productId === productId);
      if (!item) return items;
      if (item.quantity <= 1) return items.filter(i => i.productId !== productId);
      return items.map(i => i.productId === productId ? { ...i, quantity: i.quantity - 1 } : i);
    });
  }

  setQty(productId: string, qty: number): void {
    if (qty <= 0) { this.remove(productId); return; }
    this._items.update(items =>
      items.map(i => i.productId === productId ? { ...i, quantity: qty } : i)
    );
  }

  remove(productId: string): void {
    this._items.update(items => items.filter(i => i.productId !== productId));
  }

  clear(): void { this._items.set([]); }

  checkout(customerId: string) {
    const payload = {
      customerId,
      items: this._items().map(i => ({ productId: i.productId, quantity: i.quantity })),
    };
    return this.http.post<any>(`${this.API}/orders`, payload);
  }
}
