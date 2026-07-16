import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatIconModule],
  styleUrls: ['./register.component.css'],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-900 px-4">
      <div class="w-full max-w-md bg-slate-800 border border-slate-700/60 p-8 rounded-2xl shadow-xl">
        <div class="text-center mb-6">
          <h2 class="text-2xl font-bold text-white">Create Account</h2>
          <p class="text-slate-400 text-sm mt-1">Get started with your free fintech portal</p>
        </div>

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-slate-300 text-sm font-semibold mb-1">First Name</label>
              <input type="text" formControlName="firstName"
                     class="w-full px-4 py-2 bg-slate-900 border border-slate-700 text-white rounded-xl focus:border-emerald-500 outline-none">
            </div>
            <div>
              <label class="block text-slate-300 text-sm font-semibold mb-1">Last Name</label>
              <input type="text" formControlName="lastName"
                     class="w-full px-4 py-2 bg-slate-900 border border-slate-700 text-white rounded-xl focus:border-emerald-500 outline-none">
            </div>
          </div>

          <div>
            <label class="block text-slate-300 text-sm font-semibold mb-1">Username</label>
            <input type="text" formControlName="username"
                   class="w-full px-4 py-2 bg-slate-900 border border-slate-700 text-white rounded-xl focus:border-emerald-500 outline-none">
            <div *ngIf="registerForm.get('username')?.touched && registerForm.get('username')?.invalid" class="text-red-400 text-xs mt-1">
              Username is required (min 3 characters)
            </div>
          </div>

          <div>
            <label class="block text-slate-300 text-sm font-semibold mb-1">Email</label>
            <input type="email" formControlName="email"
                   class="w-full px-4 py-2 bg-slate-900 border border-slate-700 text-white rounded-xl focus:border-emerald-500 outline-none">
            <div *ngIf="registerForm.get('email')?.touched && registerForm.get('email')?.invalid" class="text-red-400 text-xs mt-1">
              Provide a valid email address
            </div>
          </div>

          <div>
            <label class="block text-slate-300 text-sm font-semibold mb-1">Password</label>
            <input type="password" formControlName="password"
                   class="w-full px-4 py-2 bg-slate-900 border border-slate-700 text-white rounded-xl focus:border-emerald-500 outline-none">
            <div *ngIf="registerForm.get('password')?.touched && registerForm.get('password')?.invalid" class="text-red-400 text-xs mt-1">
              Password must be at least 6 characters
            </div>
          </div>

          <button type="submit" [disabled]="registerForm.invalid"
                  class="w-full py-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-700 disabled:text-slate-500 text-slate-950 font-bold rounded-xl transition-all shadow-lg mt-2">
            Create Account
          </button>
        </form>

        <p class="text-center text-slate-400 text-sm mt-6">
          Already have an account?
          <a routerLink="/auth/login" class="text-emerald-400 hover:underline font-semibold">Sign in</a>
        </p>
      </div>
    </div>
  `
})
export class RegisterComponent {
  registerForm: FormGroup;

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router, private toast: ToastService) {
    this.registerForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      firstName: [''],
      lastName: ['']
    });
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      this.authService.register(this.registerForm.value).subscribe({
        next: () => {
          this.toast.showSuccess('Registration successful! Please login.');
          this.router.navigate(['/auth/login']);
        },
        error: () => {}
      });
    }
  }
}
