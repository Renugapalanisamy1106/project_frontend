import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../core/services/toast.service';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  profileForm: FormGroup;
  passwordForm: FormGroup;
  loading = true;

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private toast: ToastService
  ) {
    this.profileForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      firstName: [''],
      lastName: [''],
      notificationSettings: ['budget,savings,emi,goals']
    });

    this.passwordForm = this.fb.group({
      oldPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit(): void {
    this.fetchProfile();
  }

  fetchProfile(): void {
    this.apiService.get('/profile').subscribe({
      next: (res) => {
        this.profileForm.patchValue({
          email: res.email,
          firstName: res.firstName,
          lastName: res.lastName,
          notificationSettings: res.notificationSettings
        });
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  onSubmitProfile(): void {
    if (this.profileForm.valid) {
      this.apiService.put('/profile', this.profileForm.value).subscribe({
        next: () => {
          this.toast.showSuccess('Profile information updated successfully!');
          this.fetchProfile();
        }
      });
    }
  }

  onSubmitPassword(): void {
    if (this.passwordForm.valid) {
      this.apiService.put('/profile/password', this.passwordForm.value).subscribe({
        next: () => {
          this.toast.showSuccess('Password updated successfully!');
          this.passwordForm.reset();
        }
      });
    }
  }
}
