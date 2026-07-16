import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-loans',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule, MatDialogModule],
  templateUrl: './loans.component.html',
  styleUrls: ['./loans.component.css']
})
export class LoansComponent implements OnInit {
  loansList: any[] = [];
  loanForm: FormGroup;
  calculatorForm: FormGroup;
  showForm = false;
  editingId: number | null = null;
  loading = true;

  calculatedEmi = 0;

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private toast: ToastService,
    private dialog: MatDialog
  ) {
    this.loanForm = this.fb.group({
      loanName: ['', Validators.required],
      principalAmount: ['', [Validators.required, Validators.min(1)]],
      interestRate: ['', [Validators.required, Validators.min(0.01)]],
      tenureMonths: ['', [Validators.required, Validators.min(1)]],
      startDate: [new Date().toISOString().split('T')[0], Validators.required],
      remainingBalance: ['', [Validators.required, Validators.min(0)]]
    });

    this.calculatorForm = this.fb.group({
      p: ['10000', [Validators.required, Validators.min(1)]],
      r: ['5.5', [Validators.required, Validators.min(0.01)]],
      n: ['24', [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit(): void {
    this.fetchLoans();
    this.runCalculator();

    this.calculatorForm.valueChanges.subscribe(() => {
      this.runCalculator();
    });
  }

  fetchLoans(): void {
    this.apiService.get('/loans').subscribe({
      next: (res) => {
        this.loansList = res;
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

  editLoan(loan: any): void {
    this.editingId = loan.id;
    this.loanForm.patchValue({
      loanName: loan.loanName,
      principalAmount: loan.principalAmount,
      interestRate: loan.interestRate,
      tenureMonths: loan.tenureMonths,
      startDate: loan.startDate,
      remainingBalance: loan.remainingBalance
    });
    this.showForm = true;
  }

  resetForm(): void {
    this.editingId = null;
    this.loanForm.reset({
      loanName: '',
      principalAmount: '',
      interestRate: '',
      tenureMonths: '',
      startDate: new Date().toISOString().split('T')[0],
      remainingBalance: ''
    });
  }

  onSubmit(): void {
    if (this.loanForm.valid) {
      if (this.editingId) {
        this.apiService.put(`/loans/${this.editingId}`, this.loanForm.value).subscribe({
          next: () => {
            this.toast.showSuccess('Loan record updated!');
            this.fetchLoans();
            this.toggleForm();
          }
        });
      } else {
        this.apiService.post('/loans', this.loanForm.value).subscribe({
          next: () => {
            this.toast.showSuccess('Loan profile registered!');
            this.fetchLoans();
            this.toggleForm();
          }
        });
      }
    }
  }

  deleteLoan(id: number): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Loan Account',
        message: 'Are you sure you want to delete this loan track record?'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.apiService.delete(`/loans/${id}`).subscribe({
          next: () => {
            this.toast.showSuccess('Loan deleted!');
            this.fetchLoans();
          }
        });
      }
    });
  }

  runCalculator(): void {
    if (this.calculatorForm.valid) {
      const p = parseFloat(this.calculatorForm.value.p);
      const annualRate = parseFloat(this.calculatorForm.value.r);
      const n = parseInt(this.calculatorForm.value.n);

      const r = annualRate / (12 * 100);
      if (r === 0) {
        this.calculatedEmi = p / n;
        return;
      }

      this.calculatedEmi = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    }
  }
}
