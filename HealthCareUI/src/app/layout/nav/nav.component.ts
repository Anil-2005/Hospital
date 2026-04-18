import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-nav',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar">
      <div class="nav-brand">HealthCare Plus <span *ngIf="authService.isLoggedIn()" class="badge">{{authService.getRole()}}</span></div>
      <div class="nav-links">
        <ng-container *ngIf="!authService.isLoggedIn()">
          <a routerLink="/login">Login</a>
          <a routerLink="/register">Register (Patient)</a>
        </ng-container>

        <ng-container *ngIf="authService.isLoggedIn()">
          <a *ngIf="authService.getRole() === 'Patient'" routerLink="/patient-dashboard">Dashboard</a>
          <a *ngIf="authService.getRole() === 'Patient'" routerLink="/book-appointment">Book Appointment</a>
          
          <a *ngIf="authService.getRole() === 'Admin'" routerLink="/admin-dashboard">Dashboard</a>
          <a *ngIf="authService.getRole() === 'Admin'" routerLink="/add-doctor">Add Doctor</a>

          <a *ngIf="authService.getRole() === 'Doctor'" routerLink="/doctor-dashboard">Dashboard</a>

          <span class="user-name">Welcome, {{ authService.currentUser()?.name || authService.currentUser()?.username }}</span>
          <button class="logout-btn" (click)="logout()">Logout</button>
        </ng-container>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 2rem;
      background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
      color: white;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    .nav-brand {
      font-size: 1.5rem;
      font-weight: bold;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .badge {
      font-size: 0.8rem;
      background: #ff4757;
      padding: 2px 8px;
      border-radius: 12px;
    }
    .nav-links {
      display: flex;
      gap: 15px;
      align-items: center;
    }
    .nav-links a {
      color: white;
      text-decoration: none;
      padding: 8px 12px;
      border-radius: 4px;
      transition: background 0.3s;
    }
    .nav-links a:hover {
      background: rgba(255,255,255,0.2);
    }
    .logout-btn {
      background: #ff4757;
      color: white;
      border: none;
      padding: 8px 15px;
      border-radius: 4px;
      cursor: pointer;
    }
    .logout-btn:hover { background: #ff6b81; }
    .user-name { margin-right: 15px; font-weight: 500; }
  `]
})
export class NavComponent {
  authService = inject(AuthService);

  logout() {
    this.authService.logout();
  }
}
