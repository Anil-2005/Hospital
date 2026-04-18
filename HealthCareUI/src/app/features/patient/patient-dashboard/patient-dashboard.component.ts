import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChatbotComponent } from '../../chatbot/chatbot.component';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-patient-dashboard',
  standalone: true,
  imports: [CommonModule, ChatbotComponent],
  template: `
    <div class="dashboard-header card">
      <h2>My Appointments</h2>
      <p>View the status of your upcoming and past medical appointments.</p>
    </div>

    <div class="card" *ngIf="appointments.length > 0; else noData">
      <table class="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Doctor</th>
            <th>Specialty</th>
            <th>Patient Name</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let apt of appointments">
            <td>{{ apt.appointmentDate ? (apt.appointmentDate | date:'mediumDate') : (apt.createdAt | date:'mediumDate') }}</td>
            <td>Dr. {{ apt.doctorName }}</td>
            <td>{{ apt.doctorSpecialist }}</td>
            <td>{{ apt.patientName }}</td>
            <td>
              <span [ngClass]="['status-btn', 'status-' + getStatusCode(apt.status)]">
                {{ apt.status }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ng-template #noData>
      <div class="card text-center py-5">
        <h3 style="color: #7f8fa6;">No appointments found.</h3>
        <p>You haven't booked any appointments yet.</p>
      </div>
    </ng-template>
    <app-chatbot></app-chatbot>
  `,
  styles: [`
    .dashboard-header { margin-bottom: 20px; }
    .dashboard-header h2 { color: var(--primary); margin-bottom: 5px; }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th, .data-table td { padding: 12px 15px; text-align: left; border-bottom: 1px solid #eee; }
    .data-table th { background-color: #f8f9fa; color: #2f3542; font-weight: 600; }
    .status-btn { padding: 4px 10px; border-radius: 12px; font-size: 0.85rem; font-weight: 600; }
    .status-0 { background: #fff3cd; color: #856404; } /* Pending */
    .status-1 { background: #cce5ff; color: #004085; } /* In Progress */
    .status-2 { background: #d4edda; color: #155724; } /* Completed */
    .text-center { text-align: center; }
    .py-5 { padding-top: 3rem; padding-bottom: 3rem; }
  `]
})
export class PatientDashboardComponent implements OnInit {
  api = inject(ApiService);
  auth = inject(AuthService);

  appointments: any[] = [];

  ngOnInit() {
    this.loadAppointments();
  }

  loadAppointments() {
    const userId = this.auth.currentUser()?.id;
    if (!userId) return;

    this.api.getPatientAppointments(userId).subscribe({
      next: (res) => {
        if (res.success) this.appointments = res.data;
      }
    });
  }

  getStatusCode(status: string): number {
    if (status === 'InProgress') return 1;
    if (status === 'Completed') return 2;
    return 0; // Pending default
  }
}
