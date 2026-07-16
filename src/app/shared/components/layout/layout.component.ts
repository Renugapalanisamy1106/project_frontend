import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ApiService } from '../../../core/services/api.service';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, MatIconModule, MatBadgeModule, MatButtonModule],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.css']
})
export class LayoutComponent implements OnInit {
  unreadNotificationCount = 0;
  isDarkMode = false;
  user: any = null;
  isSidebarOpen = true;

  menuItems = [
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    { label: 'Income', icon: 'payments', route: '/income' },
    { label: 'Expenses', icon: 'shopping_cart', route: '/expenses' },
    { label: 'Budgets', icon: 'account_balance_wallet', route: '/budgets' },
    { label: 'Savings Goals', icon: 'track_changes', route: '/savings' },
    { label: 'Investments', icon: 'trending_up', route: '/investments' },
    { label: 'Loans', icon: 'calculate', route: '/loans' },
    { label: 'Reports', icon: 'analytics', route: '/reports' },
    { label: 'Profile', icon: 'person', route: '/profile' }
  ];

  constructor(private authService: AuthService, private apiService: ApiService, private router: Router) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe((u: any) => {
      this.user = u;
      if (u) {
        this.fetchUnreadCount();
        this.setupMenu();
      }
    });

    const darkModePref = localStorage.getItem('darkMode');
    this.isDarkMode = darkModePref === 'true';
    this.applyDarkMode();
  }

  setupMenu(): void {
    this.menuItems = [
      { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
      { label: 'Income', icon: 'payments', route: '/income' },
      { label: 'Expenses', icon: 'shopping_cart', route: '/expenses' },
      { label: 'Budgets', icon: 'account_balance_wallet', route: '/budgets' },
      { label: 'Savings Goals', icon: 'track_changes', route: '/savings' },
      { label: 'Investments', icon: 'trending_up', route: '/investments' },
      { label: 'Loans', icon: 'calculate', route: '/loans' },
      { label: 'Reports', icon: 'analytics', route: '/reports' },
      { label: 'Profile', icon: 'person', route: '/profile' }
    ];

    if (this.user && this.user.roles && this.user.roles.includes('ROLE_ADMIN')) {
      this.menuItems.push({ label: 'Admin Panel', icon: 'admin_panel_settings', route: '/admin' });
    }
  }

  fetchUnreadCount(): void {
    this.apiService.get('/notifications/unread/count').subscribe({
      next: (count: number) => {
        this.unreadNotificationCount = count;
      },
      error: () => {}
    });
  }

  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  toggleDarkMode(): void {
    this.isDarkMode = !this.isDarkMode;
    localStorage.setItem('darkMode', String(this.isDarkMode));
    this.applyDarkMode();
  }

  applyDarkMode(): void {
    const htmlEl = document.documentElement;
    if (this.isDarkMode) {
      htmlEl.classList.add('dark');
    } else {
      htmlEl.classList.remove('dark');
    }
  }

  logout(): void {
    this.authService.logout();
  }
}
