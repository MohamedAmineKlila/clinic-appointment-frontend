import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, tap, throwError } from 'rxjs';

import { Patient } from '../model/patient';
import { environment } from '../../environments/environment';
import { extractErrorMessage } from './api-error';

/** CRUD operations for /api/patients. */
@Injectable({ providedIn: 'root' })
export class PatientService {
  private apiUrl = `${environment.apiBaseUrl}/api/patients`;

  private patientsSubject = new BehaviorSubject<Patient[]>([]);
  patients$ = this.patientsSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();

  private errorSubject = new BehaviorSubject<string | null>(null);
  error$ = this.errorSubject.asObservable();

  clearError(): void {
    this.errorSubject.next(null);
  }

  constructor(private http: HttpClient) {}

  getPatients(): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    this.http.get<Patient[]>(this.apiUrl).subscribe({
      next: (patients) => {
        this.patientsSubject.next(patients);
        this.loadingSubject.next(false);
      },
      error: (error) => {
        this.patientsSubject.next([]);
        this.errorSubject.next(extractErrorMessage(error));
        this.loadingSubject.next(false);
      },
    });
  }

  getPatient(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${this.apiUrl}/${id}`).pipe(
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }

  addPatient(patient: Patient): Observable<Patient> {
    return this.http.post<Patient>(this.apiUrl, patient).pipe(
      tap(() => this.getPatients()),
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }

  updatePatient(id: number, patient: Patient): Observable<Patient> {
    return this.http.put<Patient>(`${this.apiUrl}/${id}`, patient).pipe(
      tap(() => this.getPatients()),
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }

  deletePatient(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.getPatients()),
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }
}
