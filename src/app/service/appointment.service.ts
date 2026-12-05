import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, tap, throwError } from 'rxjs';

import { Appointment } from '../model/appointment';
import { AppointmentStatus } from '../model/appointment-status';
import { environment } from '../../environments/environment';
import { extractErrorMessage } from './api-error';

/**
 * CRUD operations for /api/appointments plus the custom appointment queries
 * of the DS1 backend (by patient, by status and date range, count by status).
 */
@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private apiUrl = `${environment.apiBaseUrl}/api/appointments`;

  private appointmentsSubject = new BehaviorSubject<Appointment[]>([]);
  appointments$ = this.appointmentsSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();

  private errorSubject = new BehaviorSubject<string | null>(null);
  error$ = this.errorSubject.asObservable();

  clearError(): void {
    this.errorSubject.next(null);
  }

  constructor(private http: HttpClient) {}

  getAppointments(): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    this.http.get<Appointment[]>(this.apiUrl).subscribe({
      next: (appointments) => {
        this.appointmentsSubject.next(appointments);
        this.loadingSubject.next(false);
      },
      error: (error) => {
        this.appointmentsSubject.next([]);
        this.errorSubject.next(extractErrorMessage(error));
        this.loadingSubject.next(false);
      },
    });
  }

  /** Custom query: appointments of one patient (pushed to the same subject). */
  getAppointmentsByPatient(patientId: number): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    this.http.get<Appointment[]>(`${this.apiUrl}/patient/${patientId}`).subscribe({
      next: (appointments) => {
        this.appointmentsSubject.next(appointments);
        this.loadingSubject.next(false);
      },
      error: (error) => {
        this.appointmentsSubject.next([]);
        this.errorSubject.next(extractErrorMessage(error));
        this.loadingSubject.next(false);
      },
    });
  }

  /** Custom query: appointments of a doctor on a given date. */
  getAppointmentsByDoctorAndDate(doctorId: number, date: string): Observable<Appointment[]> {
    return this.http
      .get<Appointment[]>(`${this.apiUrl}/doctor/${doctorId}/date/${date}`)
      .pipe(catchError((error) => throwError(() => extractErrorMessage(error))));
  }

  /** Custom query: appointments with a status inside a date range.
   *  Pushed to the same subject so the list keeps rendering
   *  `appointments$ | async`. */
  findByStatusAndDateRange(status: AppointmentStatus, start: string, end: string): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    const params = new HttpParams().set('start', start).set('end', end);
    this.http
      .get<Appointment[]>(`${this.apiUrl}/status/${status}/date-range`, { params })
      .subscribe({
        next: (appointments) => {
          this.appointmentsSubject.next(appointments);
          this.loadingSubject.next(false);
        },
        error: (error) => {
          this.appointmentsSubject.next([]);
          this.errorSubject.next(extractErrorMessage(error));
          this.loadingSubject.next(false);
        },
      });
  }

  /** Custom query: number of appointments with the given status. */
  countByStatus(status: AppointmentStatus): Observable<number> {
    return this.http
      .get<number>(`${this.apiUrl}/status/${status}/count`)
      .pipe(catchError((error) => throwError(() => extractErrorMessage(error))));
  }

  getAppointment(id: number): Observable<Appointment> {
    return this.http.get<Appointment>(`${this.apiUrl}/${id}`).pipe(
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }

  addAppointment(appointment: Appointment): Observable<Appointment> {
    return this.http.post<Appointment>(this.apiUrl, appointment).pipe(
      tap(() => this.getAppointments()),
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }

  updateAppointment(id: number, appointment: Appointment): Observable<Appointment> {
    return this.http.put<Appointment>(`${this.apiUrl}/${id}`, appointment).pipe(
      tap(() => this.getAppointments()),
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }

  deleteAppointment(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.getAppointments()),
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }
}
