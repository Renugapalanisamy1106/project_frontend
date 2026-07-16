import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  styleUrls: ['./reset-password.component.css'],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-900 px-4">
      <div class="w-full max-w-md bg-slate-800 border border-slate-700/60 p-8 rounded-2xl shadow-xl">
        <div class="text-center mb-6">
          <h2 class="text-2xl font-bold text-white">Reset Password</h2>
          <p class="text-slate-400 text-sm mt-1">Enter your username and your new password</p>
        </div>

        <form [formGroup]="resetForm" (ngSubmit)="onSubmit()" class="space-y-4">
          <div>
            <label class="block text-slate-300 text-sm font-semibold mb-1">Username</label>
            <input type="text" formControlName="username"
                   class="w-full px-4 py-2 bg-slate-900 border border-slate-700 text-white rounded-xl focus:border-emerald-500 outline-none">
            <div *ngIf="resetForm.get('username')?.touched && resetForm.get('username')?.invalid" class="text-red-400 text-xs mt-1">
              Username is required
            </div>
          </div>

          <div>
            <label class="block text-slate-300 text-sm font-semibold mb-1">New Password</label>
            <input type="password" formControlName="newPassword"
                   class="w-full px-4 py-2 bg-slate-900 border border-slate-700 text-white rounded-xl focus:border-emerald-500 outline-none">
            <div *ngIf="resetForm.get('newPassword')?.touched && resetForm.get('newPassword')?.invalid" class="text-red-400 text-xs mt-1">
              Password must be at least 6 characters
            </div>
          </div>

          <button type="submit" [disabled]="resetForm.invalid"
                  class="w-full py-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-700 disabled:text-slate-500 text-slate-950 font-bold rounded-xl transition-all shadow-lg mt-2">
            Reset Password
          </button>
        </form>

        <p class="text-center text-slate-400 text-sm mt-6">
          <a routerLink="/auth/login" class="text-emerald-400 hover:underline">Back to sign in</a>
        </p>
      </div>
    </div>
  `
})
export class ResetPasswordComponent {
  resetForm: FormGroup;

  constructor(private fb: FormBuilder, private authService: AuthService, private toast: ToastService, private router: Router) {
    this.resetForm = this.fb.group({
      username: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.resetForm.valid) {
      this.authService.resetPassword(this.resetForm.value).subscribe({
        next: () => {
          this.toast.showSuccess('Password reset successfully! Log in now.');
          this.router.navigate(['/auth/login']);
        },
        error: () => {}
      });
    }
  }
}
