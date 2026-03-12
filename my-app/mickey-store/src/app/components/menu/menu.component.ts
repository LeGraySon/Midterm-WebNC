import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css'
})
export class MenuComponent {
  isOrderOpen = false;

  constructor(public auth: AuthService) {}

  toggleOrder(): void {
    this.isOrderOpen = !this.isOrderOpen;
  }

  closeOrder(): void {
    this.isOrderOpen = false;
  }
}

