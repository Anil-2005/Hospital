import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-book-appointment',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="card">
      <h2>Book an Appointment</h2>
      
      <div class="success-msg" *ngIf="successMsg">{{successMsg}}</div>
      <div class="error-msg" *ngIf="errorMsg">{{errorMsg}}</div>

      <form [formGroup]="bookingForm" (ngSubmit)="onSubmit()" *ngIf="!successMsg">
        
        <div class="form-group">
          <label>Select Doctor</label>
          <select class="form-control" formControlName="doctorId">
            <option value="" disabled>Choose a doctor based on specialty</option>
            <option *ngFor="let doc of doctors" [value]="doc.id">
              Dr. {{doc.name}} - {{doc.specialist}}
            </option>
          </select>
          <span class="error-text" *ngIf="bookingForm.get('doctorId')?.touched && bookingForm.get('doctorId')?.errors?.['required']">Please select a doctor</span>
        </div>

        <div class="grid">
          <div class="form-group">
            <label>Patient Name (For this appointment)</label>
            <input type="text" class="form-control" formControlName="patientName">
            <span class="error-text" *ngIf="bookingForm.get('patientName')?.touched && bookingForm.get('patientName')?.errors?.['required']">Patient name is required</span>
          </div>

          <div class="form-group">
            <label>Age</label>
            <input type="number" class="form-control" formControlName="patientAge">
            <span class="error-text" *ngIf="bookingForm.get('patientAge')?.touched && bookingForm.get('patientAge')?.errors?.['required']">Age is required</span>
          </div>

          <div class="form-group">
            <label>Gender</label>
            <select class="form-control" formControlName="patientGender">
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          
          <div class="form-group">
            <label>Appointment Date</label>
            <input type="date" class="form-control" formControlName="appointmentDate">
            <span class="error-text" *ngIf="bookingForm.get('appointmentDate')?.touched && bookingForm.get('appointmentDate')?.errors?.['required']">Date is required</span>
          </div>
        </div>

        <div class="form-group">
          <label>Notes / Symptoms</label>
          <textarea class="form-control" rows="3" formControlName="notes"></textarea>
        </div>

        <button type="submit" class="btn btn-primary" [disabled]="bookingForm.invalid || isLoading">
          {{ isLoading ? 'Booking...' : 'Confirm Booking' }}
        </button>
      </form>
    </div>
  `,
  styles: [`
    h2 { color: var(--primary); margin-bottom: 20px; }
    .success-msg { background: #d4edda; color: #155724; padding: 15px; border-radius: 4px; margin-bottom: 20px; }
    .error-msg { background: #f8d7da; color: #721c24; padding: 15px; border-radius: 4px; margin-bottom: 20px; }
  `]
})
export class BookAppointmentComponent implements OnInit {
  api = inject(ApiService);
  auth = inject(AuthService);
  fb = inject(FormBuilder);
  router = inject(Router);

  doctors: any[] = [];
  isLoading = false;
  successMsg = '';
  errorMsg = '';

  bookingForm: FormGroup = this.fb.group({
    doctorId: ['', Validators.required],
    patientName: ['', Validators.required],
    patientAge: ['', [Validators.required, Validators.min(1)]],
    patientGender: ['Male', Validators.required],
    appointmentDate: ['', Validators.required],
    notes: ['']
  });

  ngOnInit() {
    // Pre-fill patient name from logged in user
    const user = this.auth.currentUser();
    if (user && user.name) {
      this.bookingForm.patchValue({ patientName: user.name });
    }

    this.loadDoctors();
  }

  loadDoctors() {
    this.api.getDoctors().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.doctors = res.data;
          // Set first doctor as default if none selected
          if (this.doctors.length > 0 && !this.bookingForm.value.doctorId) {
            this.bookingForm.patchValue({ doctorId: this.doctors[0].id });
          }
        }
      }
    });
  }

  onSubmit() {
    if (this.bookingForm.invalid) return;

    this.isLoading = true;
    this.errorMsg = '';
    this.successMsg = '';

    const payload = {
      ...this.bookingForm.value,
      userId: this.auth.currentUser().id
    };

    this.api.bookAppointment(payload).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.success) {
          this.successMsg = 'Appointment booked successfully!';
          setTimeout(() => this.router.navigate(['/patient-dashboard']), 2000);
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMsg = err.error?.message || 'Failed to book appointment';
      }
    });
  }
}
