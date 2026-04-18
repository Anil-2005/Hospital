import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="login-wrapper">
      <div class="card login-card">
        <h2>Welcome Back</h2>
        <p class="subtitle">Please login to your account</p>
        
        <div class="role-selector">
          <button [class.active]="role === 'patient'" (click)="role = 'patient'">Patient</button>
          <button [class.active]="role === 'doctor'" (click)="role = 'doctor'">Doctor</button>
          <button [class.active]="role === 'admin'" (click)="role = 'admin'">Admin</button>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          
          <div class="form-group" *ngIf="role !== 'admin'">
            <label>Email</label>
            <input type="email" class="form-control" formControlName="email" placeholder="Enter your email">
            <span class="error-text" *ngIf="loginForm.get('email')?.touched && loginForm.get('email')?.errors?.['required']">Email is required</span>
            <span class="error-text" *ngIf="loginForm.get('email')?.touched && loginForm.get('email')?.errors?.['email']">Invalid email format</span>
          </div>

          <div class="form-group" *ngIf="role === 'admin'">
            <label>Username</label>
            <input type="text" class="form-control" formControlName="username" placeholder="Enter admin username">
            <span class="error-text" *ngIf="loginForm.get('username')?.touched && loginForm.get('username')?.errors?.['required']">Username is required</span>
          </div>

          <div class="form-group">
            <label>Password</label>
            <input type="password" class="form-control" formControlName="password" placeholder="Enter your password">
            <span class="error-text" *ngIf="loginForm.get('password')?.touched && loginForm.get('password')?.errors?.['required']">Password is required</span>
          </div>

          <div class="error-summary" *ngIf="errorMsg">{{errorMsg}}</div>

          <button type="submit" class="btn btn-primary w-100" [disabled]="loginForm.invalid || isLoading">
            {{ isLoading ? 'Logging in...' : 'Login' }}
          </button>
          
          <div class="register-link" *ngIf="role === 'patient'">
            Don't have an account? <a routerLink="/register">Register here</a>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .login-wrapper {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 80vh;
    }
    .login-card {
      width: 100%;
      max-width: 400px;
    }
    h2 { text-align: center; color: var(--primary); margin-bottom: 5px; }
    .subtitle { text-align: center; color: #7f8fa6; margin-bottom: 25px; font-size: 0.9rem; }
    .role-selector {
      display: flex;
      background: #f1f2f6;
      border-radius: 8px;
      padding: 4px;
      margin-bottom: 25px;
    }
    .role-selector button {
      flex: 1;
      padding: 8px 0;
      border: none;
      background: transparent;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
      color: #57606f;
      transition: all 0.2s;
    }
    .role-selector button.active {
      background: white;
      color: var(--primary);
      box-shadow: 0 2px 5px rgba(0,0,0,0.05);
    }
    .w-100 { width: 100%; margin-top: 10px; }
    .error-summary { color: var(--danger); text-align: center; margin-bottom: 15px; font-size: 0.9rem; background: #ffeaa7; padding: 10px; border-radius: 4px; }
    .register-link { text-align: center; margin-top: 20px; font-size: 0.9rem; }
    .register-link a { color: var(--primary); text-decoration: none; font-weight: 600; }
  `]
})
export class LoginComponent {
  authService = inject(AuthService);
  fb = inject(FormBuilder);

  role: 'patient' | 'doctor' | 'admin' = 'patient';
  isLoading = false;
  errorMsg = '';

  loginForm: FormGroup = this.fb.group({
    email: [''],
    username: [''],
    password: ['', Validators.required]
  });

  onSubmit() {
    // Dynamic validation based on role
    if (this.role === 'admin') {
      if (!this.loginForm.value.username || !this.loginForm.value.password) return;
    } else {
      if (!this.loginForm.value.email || !this.loginForm.value.password) return;
    }

    this.isLoading = true;
    this.errorMsg = '';
    
    const creds = this.role === 'admin' 
      ? { username: this.loginForm.value.username, password: this.loginForm.value.password }
      : { email: this.loginForm.value.email, password: this.loginForm.value.password };

    this.authService.login(this.role, creds).subscribe({
      next: () => this.isLoading = false,
      error: (err) => {
        this.isLoading = false;
        this.errorMsg = err.error?.message || 'Invalid credentials';
      }
    });
  }
}
