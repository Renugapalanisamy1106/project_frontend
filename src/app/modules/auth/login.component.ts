import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatIconModule],
  styleUrls: ['./login.component.css'],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-900 px-4">
      <div class="w-full max-w-md bg-slate-800 border border-slate-700/60 p-8 rounded-2xl shadow-xl">
        <div class="text-center mb-8">
          <div class="inline-flex p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400 mb-3">
            <mat-icon class="scale-125">account_balance</mat-icon>
          </div>
          <h2 class="text-2xl font-bold text-white">Welcome back</h2>
          <p class="text-slate-400 text-sm mt-1">Access your financial services cockpit</p>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-5">
          <div>
            <label class="block text-slate-300 text-sm font-semibold mb-2">Username</label>
            <input type="text" formControlName="username"
                   class="w-full px-4 py-3 bg-slate-900 border border-slate-700 text-white rounded-xl focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all duration-200">
            <div *ngIf="loginForm.get('username')?.touched && loginForm.get('username')?.invalid" class="text-red-400 text-xs mt-1">
              Username is required
            </div>
          </div>

          <div>
            <label class="block text-slate-300 text-sm font-semibold mb-2">Password</label>
            <input type="password" formControlName="password"
                   class="w-full px-4 py-3 bg-slate-900 border border-slate-700 text-white rounded-xl focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all duration-200">
            <div *ngIf="loginForm.get('password')?.touched && loginForm.get('password')?.invalid" class="text-red-400 text-xs mt-1">
              Password is required (min 6 characters)
            </div>
          </div>

          <div class="flex items-center justify-between text-sm">
            <a routerLink="/auth/forgot-password" class="text-emerald-400 hover:underline">Forgot password?</a>
          </div>

          <button type="submit" [disabled]="loginForm.invalid"
                  class="w-full py-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-700 disabled:text-slate-500 text-slate-950 font-bold rounded-xl transition-all shadow-lg hover:shadow-emerald-500/10">
            Sign In
          </button>
        </form>

        <p class="text-center text-slate-400 text-sm mt-6">
          Don't have an account?
          <a routerLink="/auth/register" class="text-emerald-400 hover:underline font-semibold">Sign up</a>
        </p>
      </div>
    </div>
  `
})
export class LoginComponent {
  loginForm: FormGroup;

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router, private toast: ToastService) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.authService.login(this.loginForm.value).subscribe({
        next: () => {
          this.toast.showSuccess('Login successful!');
          this.router.navigate(['/dashboard']);
        },
        error: () => {}
      });
    }
  }
}
