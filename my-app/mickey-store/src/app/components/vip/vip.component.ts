import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-vip',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vip.component.html',
  styleUrl: './vip.component.css'
})
export class VipComponent implements OnInit {
  limit    = 5;
  customers = signal<any[]>([]);
  loading   = signal(false);
  error     = signal('');

  constructor(private api: ApiService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.api.getVipCustomers(this.limit).subscribe({
      next: (res) => { this.customers.set(res.data ?? res); this.loading.set(false); },
      error: () => { this.error.set('⚠️ Không thể tải dữ liệu.'); this.loading.set(false); }
    });
  }

  formatPrice(n: number): string {
    return (n ?? 0).toLocaleString('vi-VN') + ' ₫';
  }
}
