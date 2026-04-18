import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../services/api.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-doctor',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="add-doctor-wrapper">
      <div class="card add-card">
        <h2>Add New Doctor</h2>
        <p class="subtitle">Register a new doctor into the system.</p>
        
        <div class="success-msg" *ngIf="successMsg">{{successMsg}}</div>
        <div class="error-msg" *ngIf="errorMsg">{{errorMsg}}</div>

        <form [formGroup]="doctorForm" (ngSubmit)="onSubmit()" *ngIf="!successMsg">
          
          <div class="form-group">
            <label>Dr. Name</label>
            <input type="text" class="form-control" formControlName="name" placeholder="E.g. Gregory House">
            <span class="error-text" *ngIf="doctorForm.get('name')?.touched && doctorForm.get('name')?.errors?.['required']">Name is required</span>
          </div>
          
          <div class="form-group">
            <label>Email Address</label>
            <input type="email" class="form-control" formControlName="email">
            <span class="error-text" *ngIf="doctorForm.get('email')?.touched && doctorForm.get('email')?.errors?.['required']">Email is required</span>
            <span class="error-text" *ngIf="doctorForm.get('email')?.touched && doctorForm.get('email')?.errors?.['email']">Invalid email</span>
          </div>

          <div class="form-group">
            <label>Specialist</label>
            <select class="form-control" formControlName="specialist">
              <option value="">Select Specialty</option>
              <option value="Cardiologist">Cardiologist</option>
              <option value="Dermatologist">Dermatologist</option>
              <option value="Neurologist">Neurologist</option>
              <option value="Pediatrician">Pediatrician</option>
              <option value="General Physician">General Physician</option>
              <option value="Orthopedic">Orthopedic</option>
            </select>
            <span class="error-text" *ngIf="doctorForm.get('specialist')?.touched && doctorForm.get('specialist')?.errors?.['required']">Specialty is required</span>
          </div>

          <div class="form-group">
            <label>Phone Number</label>
            <input type="tel" class="form-control" formControlName="phone">
          </div>

          <div class="form-group">
            <label>Password (For Doctor Login)</label>
            <input type="password" class="form-control" formControlName="password">
            <span class="error-text" *ngIf="doctorForm.get('password')?.touched && doctorForm.get('password')?.errors?.['required']">Password is required</span>
            <span class="error-text" *ngIf="doctorForm.get('password')?.touched && doctorForm.get('password')?.errors?.['minlength']">Min 6 characters</span>
          </div>

          <button type="submit" class="btn btn-primary w-100" [disabled]="doctorForm.invalid || isLoading">
            {{ isLoading ? 'Adding...' : 'Add Doctor' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .add-doctor-wrapper { display: flex; justify-content: center; }
    .add-card { width: 100%; max-width: 500px; }
    h2 { color: var(--primary); margin-bottom: 5px; text-align: center; }
    .subtitle { color: #7f8fa6; margin-bottom: 25px; text-align: center; }
    .w-100 { width: 100%; margin-top: 10px; }
    .success-msg { background: #d4edda; color: #155724; padding: 15px; border-radius: 4px; margin-bottom: 20px; text-align: center; }
    .error-msg { background: #f8d7da; color: #721c24; padding: 15px; border-radius: 4px; margin-bottom: 20px; text-align: center; }
  `]
})
export class AddDoctorComponent {
  api = inject(ApiService);
  fb = inject(FormBuilder);
  router = inject(Router);

  isLoading = false;
  successMsg = '';
  errorMsg = '';

  doctorForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    specialist: ['', Validators.required],
    phone: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  onSubmit() {
    if (this.doctorForm.invalid) return;

    this.isLoading = true;
    this.errorMsg = '';
    this.successMsg = '';

    this.api.addDoctor(this.doctorForm.value).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.success) {
          this.successMsg = 'Doctor added successfully!';
          setTimeout(() => this.router.navigate(['/admin-dashboard']), 2000);
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMsg = err.error?.message || 'Failed to add doctor';
      }
    });
  }
}
