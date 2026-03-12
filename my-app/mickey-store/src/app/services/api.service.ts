import { Injectable } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";

@Injectable({ providedIn: "root" })
export class ApiService {
  private readonly BASE = "http://localhost:3000/api";

  constructor(private http: HttpClient) {}

  // -- Auth (mock login against BE employees / customers) -------------------
  loginEmployee(email: string, password: string) {
    return this.http.post<any>(`${this.BASE}/auth/login`, { email, password });
  }

  // -- Products -------------------------------------------------------------
  getProducts(filters?: { name?: string; minPrice?: number; maxPrice?: number; model?: string; madeBy?: string; category?: string }) {
    let params = new HttpParams();
    if (filters) {
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== undefined && v !== '') params = params.set(k, String(v));
      });
    }
    return this.http.get<any>(`${this.BASE}/products/search`, { params });
  }

  // -- Categories -----------------------------------------------------------
  getCategories() {
    return this.http.get<any[]>(`${this.BASE}/categories`);
  }

  // -- Customers -------------------------------------------------------------
  getVipCustomers(limit = 10) {
    return this.http.get<any>(`${this.BASE}/customers/vip?limit=${limit}`);
  }

  getCustomerByEmail(email: string) {
    return this.http.get<any>(`${this.BASE}/customers?email=${email}`);
  }

  // -- Revenue ---------------------------------------------------------------
  getRevenue(from?: string, to?: string) {
    let params = new HttpParams();
    if (from) params = params.set("from", from);
    if (to)   params = params.set("to", to);
    return this.http.get<any>(`${this.BASE}/statistics/revenue`, { params });
  }

  getOverview() {
    return this.http.get<any>(`${this.BASE}/statistics/overview`);
  }
}
