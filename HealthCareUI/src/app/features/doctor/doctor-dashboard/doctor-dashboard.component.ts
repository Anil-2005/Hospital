import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChatbotComponent } from '../../chatbot/chatbot.component';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-doctor-dashboard',
  standalone: true,
  imports: [CommonModule, ChatbotComponent],
  template: `
    <div class="dashboard-header card">
      <h2>Welcome, Dr. {{ auth.currentUser()?.name }}</h2>
      <p>Manage your patient appointments and update their status.</p>
    </div>

    <div class="card" *ngIf="appointments.length > 0; else noData">
      <table class="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Patient Name</th>
            <th>Age/Gender</th>
            <th>Notes / Symptoms</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let apt of appointments">
            <td>{{ apt.appointmentDate ? (apt.appointmentDate | date:'mediumDate') : (apt.createdAt | date:'mediumDate') }}</td>
            <td><strong>{{ apt.patientName }}</strong></td>
            <td>{{ apt.patientAge }} / {{ apt.patientGender }}</td>
            <td>{{ apt.notes || 'No notes provided' }}</td>
            <td>
              <span [ngClass]="['status-badge', 'status-' + getStatusCode(apt.status)]">
                {{ apt.status }}
              </span>
            </td>
            <td>
              <select class="form-control status-select" [value]="getStatusCode(apt.status)" (change)="updateStatus(apt.id, $event)">
                <option value="0">Pending</option>
                <option value="1">In Progress</option>
                <option value="2">Completed</option>
              </select>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ng-template #noData>
      <div class="card text-center py-5">
        <h3 style="color: #7f8fa6;">No appointments.</h3>
        <p>You have no appointments assigned to you currently.</p>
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
    
    .status-badge { padding: 4px 10px; border-radius: 12px; font-size: 0.85rem; font-weight: 600; }
    .status-0 { background: #fff3cd; color: #856404; } /* Pending */
    .status-1 { background: #cce5ff; color: #004085; } /* In Progress */
    .status-2 { background: #d4edda; color: #155724; } /* Completed */
    
    .status-select { padding: 5px; width: auto; font-size: 0.9rem; }
    .text-center { text-align: center; }
    .py-5 { padding-top: 3rem; padding-bottom: 3rem; }
  `]
})
export class DoctorDashboardComponent implements OnInit {
  api = inject(ApiService);
  auth = inject(AuthService);

  appointments: any[] = [];

  ngOnInit() {
    this.loadAppointments();
  }

  loadAppointments() {
    const doctorId = this.auth.currentUser()?.id;
    if (!doctorId) return;

    this.api.getDoctorAppointments(doctorId).subscribe({
      next: (res) => {
        if (res.success) this.appointments = res.data;
      }
    });
  }

  updateStatus(appointmentId: number, event: any) {
    const newStatus = Number(event.target.value);
    
    this.api.updateAppointmentStatus(appointmentId, newStatus).subscribe({
      next: (res) => {
        if (res.success) {
          // Update local state
          const apt = this.appointments.find(a => a.id === appointmentId);
          if (apt) {
            apt.status = newStatus === 0 ? 'Pending' : (newStatus === 1 ? 'InProgress' : 'Completed');
          }
        }
      },
      error: (err) => {
        alert('Failed to update status: ' + err.error?.message);
        this.loadAppointments(); // revert changes on UI
      }
    });
  }

  getStatusCode(status: string): number {
    if (status === 'InProgress') return 1;
    if (status === 'Completed') return 2;
    return 0; // Pending default
  }
}
