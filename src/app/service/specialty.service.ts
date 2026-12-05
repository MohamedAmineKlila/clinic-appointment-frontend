import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, tap, throwError } from 'rxjs';

import { Specialty } from '../model/specialty';
import { environment } from '../../environments/environment';
import { extractErrorMessage } from './api-error';

/**
 * CRUD operations for /api/specialties.
 *
 * Follows the course pattern: a BehaviorSubject keeps the current list so
 * every component rendering `specialties$ | async` is refreshed after a
 * create, an update or a delete. Every error is converted into a readable
 * message (see api-error.ts) before being re-thrown, so components can show
 * it to the user and keep their state consistent.
 */
@Injectable({ providedIn: 'root' })
export class SpecialtyService {
  private apiUrl = `${environment.apiBaseUrl}/api/specialties`;

  private specialtiesSubject = new BehaviorSubject<Specialty[]>([]);
  specialties$ = this.specialtiesSubject.asObservable();

  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();

  private errorSubject = new BehaviorSubject<string | null>(null);
  error$ = this.errorSubject.asObservable();

  clearError(): void {
    this.errorSubject.next(null);
  }

  constructor(private http: HttpClient) {}

  getSpecialties(): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    this.http.get<Specialty[]>(this.apiUrl).subscribe({
      next: (specialties) => {
        this.specialtiesSubject.next(specialties);
        this.loadingSubject.next(false);
      },
      error: (error) => {
        this.specialtiesSubject.next([]);
        this.errorSubject.next(extractErrorMessage(error));
        this.loadingSubject.next(false);
      },
    });
  }

  getSpecialty(id: number): Observable<Specialty> {
    return this.http.get<Specialty>(`${this.apiUrl}/${id}`).pipe(
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }

  addSpecialty(specialty: Specialty): Observable<Specialty> {
    return this.http.post<Specialty>(this.apiUrl, specialty).pipe(
      tap(() => this.getSpecialties()),
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }

  updateSpecialty(id: number, specialty: Specialty): Observable<Specialty> {
    return this.http.put<Specialty>(`${this.apiUrl}/${id}`, specialty).pipe(
      tap(() => this.getSpecialties()),
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }

  deleteSpecialty(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.getSpecialties()),
      catchError((error) => throwError(() => extractErrorMessage(error)))
    );
  }
}
