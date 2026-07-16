import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-budget',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule, MatDialogModule],
  templateUrl: './budget.component.html',
  styleUrls: ['./budget.component.css']
})
export class BudgetComponent implements OnInit {
  budgetList: any[] = [];
  budgetForm: FormGroup;
  showForm = false;
  editingId: number | null = null;
  loading = true;

  currentMonth = new Date().toISOString().substring(0, 7); // YYYY-MM
  categories = ['Housing', 'Food', 'Utilities', 'Transportation', 'Entertainment', 'Healthcare', 'Education', 'Other'];

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private toast: ToastService,
    private dialog: MatDialog
  ) {
    this.budgetForm = this.fb.group({
      category: ['Housing', Validators.required],
      limitAmount: ['', [Validators.required, Validators.min(1)]],
      month: [this.currentMonth, Validators.required]
    });
  }

  ngOnInit(): void {
    this.fetchBudgets();
  }

  fetchBudgets(): void {
    this.apiService.get(`/budgets/month/${this.currentMonth}`).subscribe({
      next: (res) => {
        this.budgetList = res;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  onMonthChange(newMonth: string): void {
    this.currentMonth = newMonth;
    this.loading = true;
    this.fetchBudgets();
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.resetForm();
    }
  }

  editBudget(budget: any): void {
    this.editingId = budget.id;
    this.budgetForm.patchValue({
      category: budget.category,
      limitAmount: budget.limitAmount,
      month: budget.month
    });
    this.showForm = true;
  }

  resetForm(): void {
    this.editingId = null;
    this.budgetForm.reset({
      category: 'Housing',
      limitAmount: '',
      month: this.currentMonth
    });
  }

  onSubmit(): void {
    if (this.budgetForm.valid) {
      if (this.editingId) {
        this.apiService.put(`/budgets/${this.editingId}`, this.budgetForm.value).subscribe({
          next: () => {
            this.toast.showSuccess('Budget updated successfully!');
            this.fetchBudgets();
            this.toggleForm();
          }
        });
      } else {
        this.apiService.post('/budgets', this.budgetForm.value).subscribe({
          next: () => {
            this.toast.showSuccess('Budget created successfully!');
            this.fetchBudgets();
            this.toggleForm();
          }
        });
      }
    }
  }

  deleteBudget(id: number): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Budget',
        message: 'Are you sure you want to delete this budget ceiling?'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.apiService.delete(`/budgets/${id}`).subscribe({
          next: () => {
            this.toast.showSuccess('Budget entry deleted!');
            this.fetchBudgets();
          }
        });
      }
    });
  }

  getProgressPercentage(budget: any): number {
    if (!budget.limitAmount || budget.limitAmount === 0) return 0;
    return Math.min(100, Math.round((budget.spentAmount / budget.limitAmount) * 100));
  }

  isBudgetExceeded(budget: any): boolean {
    return budget.spentAmount > budget.limitAmount;
  }
}
