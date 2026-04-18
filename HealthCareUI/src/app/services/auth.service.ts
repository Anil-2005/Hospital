import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, tap, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:5003/api/Auth';
  
  // Storing the current logged-in user details
  currentUser = signal<any>(null);

  constructor(private http: HttpClient, private router: Router) {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      this.currentUser.set(JSON.parse(savedUser));
    }
  }

  login(type: 'patient' | 'doctor' | 'admin', credentials: any) {
    let url = `${this.apiUrl}/login`;
    if (type === 'doctor') url = `${this.apiUrl}/doctor/login`;
    if (type === 'admin') url = `${this.apiUrl}/admin/login`;

    return this.http.post<any>(url, credentials).pipe(
      tap(res => {
        if (res.success) {
          this.currentUser.set(res.data);
          localStorage.setItem('user', JSON.stringify(res.data));
          
          if (res.data.role === 'Admin') this.router.navigate(['/admin-dashboard']);
          else if (res.data.role === 'Doctor') this.router.navigate(['/doctor-dashboard']);
          else this.router.navigate(['/patient-dashboard']);
        }
      })
    );
  }

  register(data: any) {
    return this.http.post<any>(`${this.apiUrl}/register`, data).pipe(
      tap(res => {
        if (res.success) {
          this.currentUser.set(res.data);
          localStorage.setItem('user', JSON.stringify(res.data));
          this.router.navigate(['/patient-dashboard']);
        }
      })
    );
  }

  logout() {
    this.currentUser.set(null);
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return !!this.currentUser();
  }

  getRole(): string {
    return this.currentUser()?.role || '';
  }
}
