import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, tap, throwError } from 'rxjs';

import { Doctor } from '../model/doctor';
import { environment } from '../../environments/environment';
import { extractErrorMessage } from './api-error';

/**
 * CRUD operations for /api/doctors plus two custom backend queries:
 *   GET /api/doctors/specialty/{id}  - doctors of one specialty
 *   GET /api/doctors/available?date  - doctors with no appointment that day
 */
@Injectable({ providedIn: 'root' })
export class DoctorService {
  private apiUrl = `${environment.apiBaseUrl}/api/doctors`;

  private doctorsSubject = new BehaviorSubject<Doctor[]>([]);
  doctors$ = this.doctorsSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();

  private errorSubject = new BehaviorSubject<string | null>(null);
  error$ = this.errorSubject.asObservable();

  clearError(): void {
    this.errorSubject.next(null);
  }

  constructor(private http: HttpClient) {}

  getDoctors(): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    this.http.get<Doctor[]>(this.apiUrl).subscribe({
      next: (doctors) => {
        this.doctorsSubject.next(doctors);
        this.loadingSubject.next(false);
      },
      error: (error) => {
        this.doctorsSubject.next([]);
        this.errorSubject.next(extractErrorMessage(error));
        this.loadingSubject.next(false);
      },
    });
  }

  /** Loads the doctors of one specialty into the same subject, so the list
   *  component keeps rendering `doctors$ | async` whatever the filter is. */
  getDoctorsBySpecialty(specialtyId: number): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    this.http.get<Doctor[]>(`${this.apiUrl}/specialty/${specialtyId}`).subscribe({
      next: (doctors) => {
        this.doctorsSubject.next(doctors);
        this.loadingSubject.next(false);
      },
      error: (error) => {
        this.doctorsSubject.next([]);
        this.errorSubject.next(extractErrorMessage(error));
        this.loadingSubject.next(false);
      },
    });
  }

  /** Custom query: doctors without any appointment on the given date.
   *  The result is pushed to the same subject so the list keeps rendering
   *  `doctors$ | async` whatever the active filter is. */
  getAvailableDoctors(date: string): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    const params = new HttpParams().set('date', date);
    this.http.get<Doctor[]>(`${this.apiUrl}/available`, { params }).subscribe({
      next: (doctors) => {
        this.doctorsSubject.next(doctors);
        this.loadingSubject.next(false);
      },
      error: (error) => {
        this.doctorsSubject.next([]);
        this.errorSubject.next(extractErrorMessage(error));
        this.loadingSubject.next(false);
      },
    });
  }

  getDoctor(id: number): Observable<Doctor> {
    return this.http.get<Doctor>(`${this.apiUrl}/${id}`).pipe(
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }

  addDoctor(doctor: Doctor): Observable<Doctor> {
    return this.http.post<Doctor>(this.apiUrl, doctor).pipe(
      tap(() => this.getDoctors()),
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }

  updateDoctor(id: number, doctor: Doctor): Observable<Doctor> {
    return this.http.put<Doctor>(`${this.apiUrl}/${id}`, doctor).pipe(
      tap(() => this.getDoctors()),
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }

  deleteDoctor(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.getDoctors()),
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }
}
