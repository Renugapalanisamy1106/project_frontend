import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title class="text-xl font-bold text-slate-800">{{ data.title || 'Confirm Action' }}</h2>
    <mat-dialog-content class="text-slate-600 my-2">
      <p>{{ data.message || 'Are you sure you want to proceed?' }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end" class="gap-2 mt-4">
      <button mat-button (click)="onCancel()" class="text-slate-500 hover:bg-slate-100 px-4 py-2 rounded-lg">Cancel</button>
      <button mat-flat-button color="warn" (click)="onConfirm()" class="bg-red-600 text-white hover:bg-red-700 px-4 py-2 rounded-lg">Confirm</button>
    </mat-dialog-actions>
  `
})
export class ConfirmDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { title: string; message: string }
  ) {}

  onCancel(): void {
    this.dialogRef.close(false);
  }

  onConfirm(): void {
    this.dialogRef.close(true);
  }
}
