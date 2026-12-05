import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, tap, throwError } from 'rxjs';

import { MedicalRecord } from '../model/medical-record';
import { environment } from '../../environments/environment';
import { extractErrorMessage } from './api-error';

/** CRUD operations for /api/medical-records. */
@Injectable({ providedIn: 'root' })
export class MedicalRecordService {
  private apiUrl = `${environment.apiBaseUrl}/api/medical-records`;

  private recordsSubject = new BehaviorSubject<MedicalRecord[]>([]);
  records$ = this.recordsSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();

  private errorSubject = new BehaviorSubject<string | null>(null);
  error$ = this.errorSubject.asObservable();

  clearError(): void {
    this.errorSubject.next(null);
  }

  constructor(private http: HttpClient) {}

  getMedicalRecords(): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    this.http.get<MedicalRecord[]>(this.apiUrl).subscribe({
      next: (records) => {
        this.recordsSubject.next(records);
        this.loadingSubject.next(false);
      },
      error: (error) => {
        this.recordsSubject.next([]);
        this.errorSubject.next(extractErrorMessage(error));
        this.loadingSubject.next(false);
      },
    });
  }

  getMedicalRecord(id: number): Observable<MedicalRecord> {
    return this.http.get<MedicalRecord>(`${this.apiUrl}/${id}`).pipe(
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }

  addMedicalRecord(record: MedicalRecord): Observable<MedicalRecord> {
    return this.http.post<MedicalRecord>(this.apiUrl, record).pipe(
      tap(() => this.getMedicalRecords()),
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }

  updateMedicalRecord(id: number, record: MedicalRecord): Observable<MedicalRecord> {
    return this.http.put<MedicalRecord>(`${this.apiUrl}/${id}`, record).pipe(
      tap(() => this.getMedicalRecords()),
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }

  deleteMedicalRecord(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.getMedicalRecords()),
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }
}
