import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css']
})
export class ReportsComponent implements OnInit {
  data: any = {
    totalIncome: 0,
    totalExpense: 0,
    totalSavings: 0,
    totalInvestments: 0,
    expenseByCategory: {},
    incomeByCategory: {},
    monthlySavingsTrend: {}
  };

  loading = true;

  constructor(private apiService: ApiService, private toast: ToastService) {}

  ngOnInit(): void {
    this.fetchReportData();
  }

  fetchReportData(): void {
    this.apiService.get('/reports').subscribe({
      next: (res) => {
        this.data = res;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  downloadPdf(): void {
    this.toast.showInfo('Compiling PDF file... Please wait.');
    this.apiService.downloadPdf('/reports/pdf').subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'personal_financial_report.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        this.toast.showSuccess('PDF statement downloaded successfully!');
      },
      error: () => {
        this.toast.showError('Failed to generate PDF statement.');
      }
    });
  }

  getMapKeys(obj: any): string[] {
    return obj ? Object.keys(obj) : [];
  }
}
