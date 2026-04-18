import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChatbotComponent } from '../../chatbot/chatbot.component';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, ChatbotComponent],
  template: `
    <div class="card">
      <h2>Admin Dashboard</h2>
      <p class="subtitle">System Overview & Statistics</p>
    </div>

    <div class="grid stats-grid" *ngIf="stats">
      <div class="stat-card">
        <div class="stat-icon doctors">⚕️</div>
        <div class="stat-details">
          <h3>Total Doctors</h3>
          <p class="stat-number">{{ stats.totalDoctors }}</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon patients">👥</div>
        <div class="stat-details">
          <h3>Total Patients</h3>
          <p class="stat-number">{{ stats.totalPatients }}</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon apps-total">📅</div>
        <div class="stat-details">
          <h3>Total Appointments</h3>
          <p class="stat-number">{{ stats.totalAppointments }}</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon apps-pending">⏳</div>
        <div class="stat-details">
          <h3>Pending</h3>
          <p class="stat-number">{{ stats.pendingAppointments }}</p>
        </div>
      </div>
      
      <div class="stat-card">
        <div class="stat-icon apps-progress">🔄</div>
        <div class="stat-details">
          <h3>In Progress</h3>
          <p class="stat-number">{{ stats.inProgressAppointments }}</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon apps-done">✅</div>
        <div class="stat-details">
          <h3>Completed</h3>
          <p class="stat-number">{{ stats.completedAppointments }}</p>
        </div>
      </div>
    </div>
    <app-chatbot></app-chatbot>
  `,
  styles: [`
    h2 { color: var(--primary); margin-bottom: 5px; }
    .subtitle { color: #7f8fa6; margin-bottom: 0; }
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
    }
    
    .stat-card {
      background: white;
      border-radius: 12px;
      padding: 25px;
      display: flex;
      align-items: center;
      gap: 20px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.05);
      transition: transform 0.3s;
    }
    .stat-card:hover { transform: translateY(-5px); }
    
    .stat-icon {
      font-size: 2.5rem;
      width: 70px;
      height: 70px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f1f2f6;
    }
    
    .doctors { background: #ffeaa7; }
    .patients { background: #81ecec; }
    .apps-total { background: #a29bfe; }
    .apps-pending { background: #fab1a0; }
    .apps-progress { background: #74b9ff; }
    .apps-done { background: #55efc4; }

    .stat-details h3 { font-size: 1rem; color: #57606f; margin-bottom: 5px; }
    .stat-number { font-size: 1.8rem; font-weight: bold; color: var(--text); }
  `]
})
export class AdminDashboardComponent implements OnInit {
  api = inject(ApiService);
  stats: any = null;

  ngOnInit() {
    this.api.getDashboardStats().subscribe({
      next: (res) => {
        if (res.success) {
          this.stats = res.data;
        }
      }
    });
  }
}
