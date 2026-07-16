import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-income',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule, MatDialogModule],
  templateUrl: './income.component.html',
  styleUrls: ['./income.component.css']
})
export class IncomeComponent implements OnInit {
  incomeList: any[] = [];
  incomeForm: FormGroup;
  showForm = false;
  editingId: number | null = null;
  loading = true;

  categories = ['Salary', 'Freelance', 'Investments', 'Gifts', 'Other'];

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private toast: ToastService,
    private dialog: MatDialog
  ) {
    this.incomeForm = this.fb.group({
      source: ['', Validators.required],
      amount: ['', [Validators.required, Validators.min(0.01)]],
      date: [new Date().toISOString().split('T')[0], Validators.required],
      category: ['Salary', Validators.required],
      description: ['']
    });
  }

  ngOnInit(): void {
    this.fetchIncome();
  }

  fetchIncome(): void {
    this.apiService.get('/income').subscribe({
      next: (res) => {
        this.incomeList = res;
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

  editIncome(income: any): void {
    this.editingId = income.id;
    this.incomeForm.patchValue({
      source: income.source,
      amount: income.amount,
      date: income.date,
      category: income.category,
      description: income.description
    });
    this.showForm = true;
  }

  resetForm(): void {
    this.editingId = null;
    this.incomeForm.reset({
      source: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      category: 'Salary',
      description: ''
    });
  }

  onSubmit(): void {
    if (this.incomeForm.valid) {
      if (this.editingId) {
        this.apiService.put(`/income/${this.editingId}`, this.incomeForm.value).subscribe({
          next: () => {
            this.toast.showSuccess('Income updated successfully!');
            this.fetchIncome();
            this.toggleForm();
          }
        });
      } else {
        this.apiService.post('/income', this.incomeForm.value).subscribe({
          next: () => {
            this.toast.showSuccess('Income added successfully!');
            this.fetchIncome();
            this.toggleForm();
          }
        });
      }
    }
  }

  deleteIncome(id: number): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Income',
        message: 'Are you sure you want to delete this income entry?'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.apiService.delete(`/income/${id}`).subscribe({
          next: () => {
            this.toast.showSuccess('Income entry deleted!');
            this.fetchIncome();
          }
        });
      }
    });
  }
}
