import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-revenue',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './revenue.component.html',
  styleUrl: './revenue.component.css'
})
export class RevenueComponent implements OnInit {
  fromDate = '';
  toDate   = '';
  data     = signal<any | null>(null);
  loading  = signal(false);
  error    = signal('');

  constructor(private api: ApiService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.api.getRevenue(
      this.fromDate || undefined,
      this.toDate   || undefined
    ).subscribe({
      next: (res) => { this.data.set(res); this.loading.set(false); },
      error: () => { this.error.set('⚠️ Không thể tải dữ liệu.'); this.loading.set(false); }
    });
  }

  formatPrice(n: number): string {
    return (n ?? 0).toLocaleString('vi-VN') + ' ₫';
  }

  monthName(m: number): string {
    return `Tháng ${m}`;
  }
}
