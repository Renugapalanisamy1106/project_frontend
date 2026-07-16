import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.css']
})
export class NotificationsComponent implements OnInit {
  notificationsList: any[] = [];
  loading = true;

  constructor(private apiService: ApiService, private toast: ToastService) {}

  ngOnInit(): void {
    this.fetchNotifications();
  }

  fetchNotifications(): void {
    this.apiService.get('/notifications').subscribe({
      next: (res) => {
        this.notificationsList = res;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  markAsRead(id: number): void {
    this.apiService.put(`/notifications/${id}/read`).subscribe({
      next: () => {
        this.toast.showSuccess('Notification marked as read');
        this.fetchNotifications();
      }
    });
  }

  markAllAsRead(): void {
    this.apiService.put('/notifications/read-all').subscribe({
      next: () => {
        this.toast.showSuccess('All notifications marked as read');
        this.fetchNotifications();
      }
    });
  }

  deleteNotification(id: number): void {
    this.apiService.delete(`/notifications/${id}`).subscribe({
      next: () => {
        this.toast.showSuccess('Notification deleted');
        this.fetchNotifications();
      }
    });
  }

  getIconForType(type: string): string {
    switch (type) {
      case 'BUDGET_EXCEEDED': return 'warning';
      case 'SAVINGS_REMINDER': return 'track_changes';
      case 'EMI_REMINDER': return 'calculate';
      case 'GOAL_COMPLETION': return 'stars';
      default: return 'notifications';
    }
  }

  getIconColor(type: string): string {
    switch (type) {
      case 'BUDGET_EXCEEDED': return 'text-red-500';
      case 'SAVINGS_REMINDER': return 'text-blue-500';
      case 'EMI_REMINDER': return 'text-purple-500';
      case 'GOAL_COMPLETION': return 'text-emerald-500';
      default: return 'text-slate-400';
    }
  }
}
