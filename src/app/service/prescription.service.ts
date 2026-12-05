import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, tap, throwError } from 'rxjs';

import { Prescription } from '../model/prescription';
import { environment } from '../../environments/environment';
import { extractErrorMessage } from './api-error';

/** CRUD operations for /api/prescriptions. */
@Injectable({ providedIn: 'root' })
export class PrescriptionService {
  private apiUrl = `${environment.apiBaseUrl}/api/prescriptions`;

  private prescriptionsSubject = new BehaviorSubject<Prescription[]>([]);
  prescriptions$ = this.prescriptionsSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();

  private errorSubject = new BehaviorSubject<string | null>(null);
  error$ = this.errorSubject.asObservable();

  clearError(): void {
    this.errorSubject.next(null);
  }

  constructor(private http: HttpClient) {}

  getPrescriptions(): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    this.http.get<Prescription[]>(this.apiUrl).subscribe({
      next: (prescriptions) => {
        this.prescriptionsSubject.next(prescriptions);
        this.loadingSubject.next(false);
      },
      error: (error) => {
        this.prescriptionsSubject.next([]);
        this.errorSubject.next(extractErrorMessage(error));
        this.loadingSubject.next(false);
      },
    });
  }

  getPrescription(id: number): Observable<Prescription> {
    return this.http.get<Prescription>(`${this.apiUrl}/${id}`).pipe(
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }

  addPrescription(prescription: Prescription): Observable<Prescription> {
    return this.http.post<Prescription>(this.apiUrl, prescription).pipe(
      tap(() => this.getPrescriptions()),
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }

  updatePrescription(id: number, prescription: Prescription): Observable<Prescription> {
    return this.http.put<Prescription>(`${this.apiUrl}/${id}`, prescription).pipe(
      tap(() => this.getPrescriptions()),
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }

  deletePrescription(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.getPrescriptions()),
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }
}
