import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-expense',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatIconModule, MatDialogModule],
  templateUrl: './expense.component.html',
  styleUrls: ['./expense.component.css']
})
export class ExpenseComponent implements OnInit {
  @ViewChild('expenseChartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
  chart!: Chart;

  expenseList: any[] = [];
  filteredExpenses: any[] = [];
  expenseForm: FormGroup;
  showForm = false;
  editingId: number | null = null;
  loading = true;

  searchTerm = '';
  startDateFilter = '';
  endDateFilter = '';

  categories = ['Housing', 'Food', 'Utilities', 'Transportation', 'Entertainment', 'Healthcare', 'Education', 'Other'];

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private toast: ToastService,
    private dialog: MatDialog
  ) {
    this.expenseForm = this.fb.group({
      title: ['', Validators.required],
      amount: ['', [Validators.required, Validators.min(0.01)]],
      date: [new Date().toISOString().split('T')[0], Validators.required],
      category: ['Housing', Validators.required],
      description: ['']
    });
  }

  ngOnInit(): void {
    this.fetchExpenses();
  }

  fetchExpenses(): void {
    this.apiService.get('/expenses').subscribe({
      next: (res) => {
        this.expenseList = res;
        this.applyFilters();
        this.loading = false;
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

  editExpense(exp: any): void {
    this.editingId = exp.id;
    this.expenseForm.patchValue({
      title: exp.title,
      amount: exp.amount,
      date: exp.date,
      category: exp.category,
      description: exp.description
    });
    this.showForm = true;
  }

  resetForm(): void {
    this.editingId = null;
    this.expenseForm.reset({
      title: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      category: 'Housing',
      description: ''
    });
  }

  onSubmit(): void {
    if (this.expenseForm.valid) {
      if (this.editingId) {
        this.apiService.put(`/expenses/${this.editingId}`, this.expenseForm.value).subscribe({
          next: () => {
            this.toast.showSuccess('Expense updated successfully!');
            this.fetchExpenses();
            this.toggleForm();
          }
        });
      } else {
        this.apiService.post('/expenses', this.expenseForm.value).subscribe({
          next: () => {
            this.toast.showSuccess('Expense added successfully!');
            this.fetchExpenses();
            this.toggleForm();
          }
        });
      }
    }
  }

  deleteExpense(id: number): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Expense',
        message: 'Are you sure you want to delete this expense entry?'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.apiService.delete(`/expenses/${id}`).subscribe({
          next: () => {
            this.toast.showSuccess('Expense entry deleted!');
            this.fetchExpenses();
          }
        });
      }
    });
  }

  applyFilters(): void {
    let result = [...this.expenseList];

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      result = result.filter(e => 
        e.title.toLowerCase().includes(term) || 
        e.category.toLowerCase().includes(term) || 
        (e.description && e.description.toLowerCase().includes(term))
      );
    }

    if (this.startDateFilter && this.endDateFilter) {
      result = result.filter(e => e.date >= this.startDateFilter && e.date <= this.endDateFilter);
    }

    this.filteredExpenses = result;
    setTimeout(() => this.buildChart(), 0);
  }

  applyDateRangeFilter(): void {
    if (this.startDateFilter && this.endDateFilter) {
      this.loading = true;
      this.apiService.get('/expenses/filter', { startDate: this.startDateFilter, endDate: this.endDateFilter }).subscribe({
        next: (res) => {
          this.expenseList = res;
          this.applyFilters();
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
    } else {
      this.fetchExpenses();
    }
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.startDateFilter = '';
    this.endDateFilter = '';
    this.fetchExpenses();
  }

  buildChart(): void {
    if (!this.chartCanvas) return;

    if (this.chart) {
      this.chart.destroy();
    }

    const catMap = new Map<string, number>();
    this.filteredExpenses.forEach(e => {
      catMap.set(e.category, (catMap.get(e.category) || 0) + e.amount);
    });

    const labels = Array.from(catMap.keys());
    const data = Array.from(catMap.values());

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    this.chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: [
            'rgba(239, 68, 68, 0.7)',
            'rgba(245, 158, 11, 0.7)',
            'rgba(59, 130, 246, 0.7)',
            'rgba(16, 185, 129, 0.7)',
            'rgba(139, 92, 246, 0.7)',
            'rgba(236, 72, 153, 0.7)',
            'rgba(75, 85, 99, 0.7)'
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
}
