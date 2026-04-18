import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="register-wrapper">
      <div class="card register-card">
        <h2>Patient Registration</h2>
        <p class="subtitle">Create an account to book appointments</p>

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
          
          <div class="form-group">
            <label>Full Name</label>
            <input type="text" class="form-control" formControlName="name" placeholder="John Doe">
            <span class="error-text" *ngIf="registerForm.get('name')?.touched && registerForm.get('name')?.errors?.['required']">Name is required</span>
          </div>

          <div class="form-group">
            <label>Email Address</label>
            <input type="email" class="form-control" formControlName="email" placeholder="john@example.com">
            <span class="error-text" *ngIf="registerForm.get('email')?.touched && registerForm.get('email')?.errors?.['required']">Email is required</span>
            <span class="error-text" *ngIf="registerForm.get('email')?.touched && registerForm.get('email')?.errors?.['email']">Invalid email format</span>
          </div>

          <div class="form-group">
            <label>Phone Number</label>
            <input type="tel" class="form-control" formControlName="phone" placeholder="1234567890">
            <span class="error-text" *ngIf="registerForm.get('phone')?.touched && registerForm.get('phone')?.errors?.['required']">Phone number is required</span>
          </div>

          <div class="form-group">
            <label>Password</label>
            <input type="password" class="form-control" formControlName="password" placeholder="Create a password">
            <span class="error-text" *ngIf="registerForm.get('password')?.touched && registerForm.get('password')?.errors?.['required']">Password is required</span>
            <span class="error-text" *ngIf="registerForm.get('password')?.touched && registerForm.get('password')?.errors?.['minlength']">Password must be at least 6 characters</span>
          </div>

          <div class="error-summary" *ngIf="errorMsg">{{errorMsg}}</div>

          <button type="submit" class="btn btn-primary w-100" [disabled]="registerForm.invalid || isLoading">
            {{ isLoading ? 'Registering...' : 'Register as Patient' }}
          </button>
          
          <div class="login-link">
            Already have an account? <a routerLink="/login">Login here</a>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .register-wrapper { display: flex; justify-content: center; align-items: center; min-height: 80vh; }
    .register-card { width: 100%; max-width: 450px; }
    h2 { text-align: center; color: var(--primary); margin-bottom: 5px; }
    .subtitle { text-align: center; color: #7f8fa6; margin-bottom: 25px; font-size: 0.9rem; }
    .w-100 { width: 100%; margin-top: 15px; }
    .error-summary { color: var(--danger); text-align: center; margin-bottom: 15px; font-size: 0.9rem; background: #ffeaa7; padding: 10px; border-radius: 4px; }
    .login-link { text-align: center; margin-top: 20px; font-size: 0.9rem; }
    .login-link a { color: var(--primary); text-decoration: none; font-weight: 600; }
  `]
})
export class RegisterComponent {
  authService = inject(AuthService);
  fb = inject(FormBuilder);

  isLoading = false;
  errorMsg = '';

  registerForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  onSubmit() {
    if (this.registerForm.invalid) return;

    this.isLoading = true;
    this.errorMsg = '';

    this.authService.register(this.registerForm.value).subscribe({
      next: () => this.isLoading = false,
      error: (err) => {
        this.isLoading = false;
        this.errorMsg = err.error?.message || 'Registration failed';
      }
    });
  }
}
