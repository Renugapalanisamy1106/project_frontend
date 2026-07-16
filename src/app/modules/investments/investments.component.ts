import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-investments',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule, MatDialogModule],
  templateUrl: './investments.component.html',
  styleUrls: ['./investments.component.css']
})
export class InvestmentsComponent implements OnInit {
  @ViewChild('investChartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
  chart!: Chart;

  investmentList: any[] = [];
  investmentForm: FormGroup;
  showForm = false;
  editingId: number | null = null;
  loading = true;

  types = ['STOCKS', 'MUTUAL_FUNDS', 'GOLD', 'FIXED_DEPOSITS', 'SIP'];

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private toast: ToastService,
    private dialog: MatDialog
  ) {
    this.investmentForm = this.fb.group({
      assetName: ['', Validators.required],
      type: ['STOCKS', Validators.required],
      amountInvested: ['', [Validators.required, Validators.min(1)]],
      currentValue: ['', [Validators.required, Validators.min(0)]],
      purchaseDate: [new Date().toISOString().split('T')[0], Validators.required]
    });
  }

  ngOnInit(): void {
    this.fetchInvestments();
  }

  fetchInvestments(): void {
    this.apiService.get('/investments').subscribe({
      next: (res) => {
        this.investmentList = res;
        this.loading = false;
        setTimeout(() => this.buildChart(), 0);
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.resetForm();
    }
  }

  editInvestment(inv: any): void {
    this.editingId = inv.id;
    this.investmentForm.patchValue({
      assetName: inv.assetName,
      type: inv.type,
      amountInvested: inv.amountInvested,
      currentValue: inv.currentValue,
      purchaseDate: inv.purchaseDate
    });
    this.showForm = true;
  }

  resetForm(): void {
    this.editingId = null;
    this.investmentForm.reset({
      assetName: '',
      type: 'STOCKS',
      amountInvested: '',
      currentValue: '',
      purchaseDate: new Date().toISOString().split('T')[0]
    });
  }

  onSubmit(): void {
    if (this.investmentForm.valid) {
      if (this.editingId) {
        this.apiService.put(`/investments/${this.editingId}`, this.investmentForm.value).subscribe({
          next: () => {
            this.toast.showSuccess('Investment updated successfully!');
            this.fetchInvestments();
            this.toggleForm();
          }
        });
      } else {
        this.apiService.post('/investments', this.investmentForm.value).subscribe({
          next: () => {
            this.toast.showSuccess('Investment added successfully!');
            this.fetchInvestments();
            this.toggleForm();
          }
        });
      }
    }
  }

  deleteInvestment(id: number): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Investment',
        message: 'Are you sure you want to delete this investment entry?'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.apiService.delete(`/investments/${id}`).subscribe({
          next: () => {
            this.toast.showSuccess('Investment entry deleted!');
            this.fetchInvestments();
          }
        });
      }
    });
  }

  buildChart(): void {
    if (!this.chartCanvas) return;

    if (this.chart) {
      this.chart.destroy();
    }

    const typeMap = new Map<string, number>();
    this.investmentList.forEach(inv => {
      typeMap.set(inv.type, (typeMap.get(inv.type) || 0) + inv.currentValue);
    });

    const labels = Array.from(typeMap.keys());
    const data = Array.from(typeMap.values());

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    this.chart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: [
            'rgba(16, 185, 129, 0.7)',
            'rgba(59, 130, 246, 0.7)',
            'rgba(245, 158, 11, 0.7)',
            'rgba(139, 92, 246, 0.7)',
            'rgba(239, 68, 68, 0.7)'
          ],
          borderColor: '#ffffff',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 12,
              padding: 15
            }
          }
        }
      }
    });
  }

  getProfitOrLoss(inv: any): number {
    return inv.currentValue - inv.amountInvested;
  }

  isProfit(inv: any): boolean {
    return this.getProfitOrLoss(inv) >= 0;
  }
}
