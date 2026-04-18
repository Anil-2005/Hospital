import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'http://localhost:5003/api';

  constructor(private http: HttpClient) { }

  // Admin
  getDashboardStats(): Observable<any> {
    return this.http.get(`${this.apiUrl}/Admin/dashboard`);
  }
  
  addDoctor(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/Doctor`, data);
  }

  getDoctors(): Observable<any> {
    return this.http.get(`${this.apiUrl}/Doctor`);
  }

  // Patient
  bookAppointment(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/Appointment`, data);
  }

  getPatientAppointments(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/Appointment/patient/${userId}`);
  }

  // Doctor
  getDoctorAppointments(doctorId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/Appointment/doctor/${doctorId}`);
  }

  updateAppointmentStatus(id: number, status: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/Appointment/${id}/status`, { status });
  }
}
