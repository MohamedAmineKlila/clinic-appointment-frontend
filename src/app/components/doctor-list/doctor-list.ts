import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

import { Doctor } from '../../model/doctor';
import { Specialty } from '../../model/specialty';
import { DoctorService } from '../../service/doctor.service';
import { SpecialtyService } from '../../service/specialty.service';
import { SearchPipe } from '../../pipe/search.pipe';
import { Alert } from '../alert/alert';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-doctor-list',
  imports: [CommonModule, FormsModule, RouterLink, SearchPipe, Alert, ConfirmDialog],
  templateUrl: './doctor-list.html',
})
export class DoctorList implements OnInit {
  doctors$: Observable<Doctor[]>;
  loading$: Observable<boolean>;
  error$: Observable<string | null>;
  specialties$: Observable<Specialty[]>;

  searchTerm = '';
  /** '' means "all specialties", otherwise the id of the selected one. */
  specialtyFilter: number | '' = '';
  availableFrom = '';

  deleteSuccess: string | null = null;
  deleteError: string | null = null;
  confirming = false;
  pendingDelete: Doctor | null = null;

  constructor(
    private doctorService: DoctorService,
    private specialtyService: SpecialtyService
  ) {
    this.doctors$ = this.doctorService.doctors$;
    this.loading$ = this.doctorService.loading$;
    this.error$ = this.doctorService.error$;
    this.specialties$ = this.specialtyService.specialties$;
  }

  /** ngOnInit: loads the doctors and the specialties used by the filters. */
  ngOnInit(): void {
    this.doctorService.getDoctors();
    this.specialtyService.getSpecialties();
  }

  clearLoadError(): void {
    this.doctorService.clearError();
  }

  /** Two-way bound select: calls the custom /doctors/specialty/{id} query. */
  onSpecialtyFilterChange(): void {
    if (this.specialtyFilter === '') {
      this.doctorService.getDoctors();
    } else {
      this.doctorService.getDoctorsBySpecialty(this.specialtyFilter);
    }
  }

  /** Calls the custom /doctors/available?date= query. */
  searchAvailable(): void {
    if (!this.availableFrom) {
      return;
    }
    this.specialtyFilter = '';
    this.doctorService.getAvailableDoctors(this.availableFrom);
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.specialtyFilter = '';
    this.availableFrom = '';
    this.doctorService.getDoctors();
  }

  askDelete(doctor: Doctor): void {
    this.pendingDelete = doctor;
    this.confirming = true;
  }

  cancelDelete(): void {
    this.confirming = false;
    this.pendingDelete = null;
  }

  deleteConfirmed(): void {
    if (!this.pendingDelete?.id) {
      this.cancelDelete();
      return;
    }

    const id = this.pendingDelete.id;
    const name = `${this.pendingDelete.firstName} ${this.pendingDelete.lastName}`;

    this.doctorService.deleteDoctor(id).subscribe({
      next: () => {
        this.confirming = false;
        this.pendingDelete = null;
        this.deleteError = null;
        this.deleteSuccess = `Doctor ${name} deleted.`;
      },
      error: (message: string) => {
        this.confirming = false;
        this.pendingDelete = null;
        this.deleteError = message;
      },
    });
  }
}
