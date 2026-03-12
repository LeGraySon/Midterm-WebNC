import { Injectable, signal, computed } from "@angular/core";
import { Router } from "@angular/router";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "employee" | "customer";
  position?: string;
}

@Injectable({ providedIn: "root" })
export class AuthService {
  private readonly STORAGE_KEY = 'mickey_auth_user';

  // Reactive signal (Angular 17)
  private _user = signal<AuthUser | null>(this._loadFromStorage());

  readonly currentUser  = this._user.asReadonly();
  readonly isLoggedIn   = computed(() => this._user() !== null);
  readonly isEmployee   = computed(() => this._user()?.role === "employee");
  readonly displayName  = computed(() => this._user()?.name ?? "");

  constructor(private router: Router) {}

  // -- Called from LoginComponent after BE returns user --------------------
  login(user: AuthUser): void {
    this._user.set(user);
    sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
    this.router.navigate(['/shopping']);
  }

  logout(): void {
    this._user.set(null);
    sessionStorage.removeItem(this.STORAGE_KEY);
    this.router.navigate(['/shopping']);
  }

  private _loadFromStorage(): AuthUser | null {
    try {
      const raw = sessionStorage.getItem(this.STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
