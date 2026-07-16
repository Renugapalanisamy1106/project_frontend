import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  styleUrls: ['./forgot-password.component.css'],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-900 px-4">
      <div class="w-full max-w-md bg-slate-800 border border-slate-700/60 p-8 rounded-2xl shadow-xl">
        <div class="text-center mb-6">
          <h2 class="text-2xl font-bold text-white">Forgot Password</h2>
          <p class="text-slate-400 text-sm mt-1">Enter your registered email to reset password</p>
        </div>

        <form [formGroup]="forgotForm" (ngSubmit)="onSubmit()" class="space-y-4">
          <div>
            <label class="block text-slate-300 text-sm font-semibold mb-1">Email</label>
            <input type="email" formControlName="email"
                   class="w-full px-4 py-2 bg-slate-900 border border-slate-700 text-white rounded-xl focus:border-emerald-500 outline-none">
            <div *ngIf="forgotForm.get('email')?.touched && forgotForm.get('email')?.invalid" class="text-red-400 text-xs mt-1">
              Provide a valid email address
            </div>
          </div>

          <button type="submit" [disabled]="forgotForm.invalid"
                  class="w-full py-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-700 disabled:text-slate-500 text-slate-950 font-bold rounded-xl transition-all shadow-lg mt-2">
            Send Reset Link
          </button>
        </form>

        <p class="text-center text-slate-400 text-sm mt-6">
          <a routerLink="/auth/login" class="text-emerald-400 hover:underline">Back to sign in</a>
        </p>
      </div>
    </div>
  `
})
export class ForgotPasswordComponent {
  forgotForm: FormGroup;

  constructor(private fb: FormBuilder, private authService: AuthService, private toast: ToastService, private router: Router) {
    this.forgotForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit(): void {
    if (this.forgotForm.valid) {
      this.authService.forgotPassword(this.forgotForm.value.email).subscribe({
        next: () => {
          this.toast.showSuccess('Reset instructions sent! Redirecting...');
          this.router.navigate(['/auth/reset-password']);
        },
        error: () => {}
      });
    }
  }
}
