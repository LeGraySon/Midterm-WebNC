import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService, AuthUser } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  email    = '';
  password = '';
  role: 'employee' | 'customer' = 'employee';
  loading  = false;
  error    = '';

  private readonly API = 'http://localhost:3000/api';

  constructor(private auth: AuthService, private http: HttpClient) {}

  login(): void {
    if (!this.email.trim()) {
      this.error = 'Vui lòng nhập email.';
      return;
    }
    this.loading = true;
    this.error   = '';

    this.http.post<any>(`${this.API}/auth/login`, {
      email: this.email.trim(),
      role:  this.role,
    }).subscribe({
      next: (res) => {
        const found = res.user;
        const user: AuthUser = {
          id:       found.id,
          name:     found.name,
          email:    found.email,
          role:     this.role,
          position: found.position ?? undefined,
        };
        this.auth.login(user);
        this.loading = false;
      },
      error: (err) => {
        this.error   = err?.error?.message ?? 'Không thể kết nối Backend. Hãy chắc chắn server đang chạy.';
        this.loading = false;
      }
    });
  }
}
