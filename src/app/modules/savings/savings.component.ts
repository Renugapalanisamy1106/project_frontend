import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-savings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule, MatDialogModule],
  templateUrl: './savings.component.html',
  styleUrls: ['./savings.component.css']
})
export class SavingsComponent implements OnInit {
  goalsList: any[] = [];
  goalForm: FormGroup;
  showForm = false;
  editingId: number | null = null;
  loading = true;

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private toast: ToastService,
    private dialog: MatDialog
  ) {
    this.goalForm = this.fb.group({
      goalName: ['', Validators.required],
      targetAmount: ['', [Validators.required, Validators.min(1)]],
      currentAmount: ['0', [Validators.required, Validators.min(0)]],
      targetDate: [new Date().toISOString().split('T')[0], Validators.required]
    });
  }

  ngOnInit(): void {
    this.fetchGoals();
  }

  fetchGoals(): void {
    this.apiService.get('/savings').subscribe({
      next: (res) => {
        this.goalsList = res;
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

  editGoal(goal: any): void {
    this.editingId = goal.id;
    this.goalForm.patchValue({
      goalName: goal.goalName,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
      targetDate: goal.targetDate
    });
    this.showForm = true;
  }

  resetForm(): void {
    this.editingId = null;
    this.goalForm.reset({
      goalName: '',
      targetAmount: '',
      currentAmount: '0',
      targetDate: new Date().toISOString().split('T')[0]
    });
  }

  onSubmit(): void {
    if (this.goalForm.valid) {
      if (this.editingId) {
        this.apiService.put(`/savings/${this.editingId}`, this.goalForm.value).subscribe({
          next: () => {
            this.toast.showSuccess('Goal updated successfully!');
            this.fetchGoals();
            this.toggleForm();
          }
        });
      } else {
        this.apiService.post('/savings', this.goalForm.value).subscribe({
          next: () => {
            this.toast.showSuccess('Goal created successfully!');
            this.fetchGoals();
            this.toggleForm();
          }
        });
      }
    }
  }

  deleteGoal(id: number): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Savings Goal',
        message: 'Are you sure you want to delete this savings goal?'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.apiService.delete(`/savings/${id}`).subscribe({
          next: () => {
            this.toast.showSuccess('Goal deleted!');
            this.fetchGoals();
          }
        });
      }
    });
  }

  getProgressPercentage(goal: any): number {
    if (!goal.targetAmount || goal.targetAmount === 0) return 0;
    return Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
  }
}
