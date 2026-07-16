import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { MatIconModule } from '@angular/material/icon';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
  chart!: Chart;

  summary: any = {
    financialHealthScore: 0,
    monthlyIncome: 0,
    monthlyExpenses: 0,
    savings: 0,
    investmentSummary: 0,
    recentTransactions: []
  };

  loading = true;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.fetchDashboardData();
  }

  fetchDashboardData(): void {
    this.apiService.get('/dashboard').subscribe({
      next: (res) => {
        this.summary = res;
        this.loading = false;
        setTimeout(() => this.buildChart(), 0);
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  buildChart(): void {
    if (!this.chartCanvas) return;
    
    if (this.chart) {
      this.chart.destroy();
    }

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    this.chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Income', 'Expenses', 'Savings'],
        datasets: [{
          label: 'Current Month ($)',
          data: [
            this.summary.monthlyIncome,
            this.summary.monthlyExpenses,
            this.summary.savings
          ],
          backgroundColor: [
            'rgba(16, 185, 129, 0.65)',
            'rgba(239, 68, 68, 0.65)',
            'rgba(12, 128, 235, 0.65)'
          ],
          borderColor: [
            '#10b981',
            '#ef4444',
            '#0c80eb'
          ],
          borderWidth: 2,
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: {
              color: 'rgba(148, 163, 184, 0.1)'
            }
          },
          x: {
            grid: {
              display: false
            }
          }
        }
      }
    });
  }

  getHealthScoreColor(score: number): string {
    if (score >= 80) return 'text-emerald-500 border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20';
    if (score >= 50) return 'text-amber-500 border-amber-500 bg-amber-50 dark:bg-amber-950/20';
    return 'text-red-500 border-red-500 bg-red-50 dark:bg-red-950/20';
  }
}
