import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

import { Appointment } from '../../model/appointment';
import { APPOINTMENT_STATUSES, AppointmentStatus } from '../../model/appointment-status';
import { Patient } from '../../model/patient';
import { AppointmentService } from '../../service/appointment.service';
import { PatientService } from '../../service/patient.service';
import { SearchPipe } from '../../pipe/search.pipe';
import { Alert } from '../alert/alert';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-appointment-list',
  imports: [CommonModule, FormsModule, RouterLink, SearchPipe, Alert, ConfirmDialog],
  templateUrl: './appointment-list.html',
})
export class AppointmentList implements OnInit {
  appointments$: Observable<Appointment[]>;
  loading$: Observable<boolean>;
  error$: Observable<string | null>;
  patients$: Observable<Patient[]>;

  statuses = APPOINTMENT_STATUSES;

  searchTerm = '';
  patientFilter: number | '' = '';
  statusFilter: AppointmentStatus | '' = '';
  startDate = '';
  endDate = '';
  filterError: string | null = null;

  /** Number of appointments per status (custom /status/{s}/count query). */
  counts: Record<AppointmentStatus, number | null> = {
    BOOKED: null,
    COMPLETED: null,
    CANCELLED: null,
  };

  deleteSuccess: string | null = null;
  deleteError: string | null = null;
  confirming = false;
  pendingDelete: Appointment | null = null;

  constructor(
    private appointmentService: AppointmentService,
    private patientService: PatientService
  ) {
    this.appointments$ = this.appointmentService.appointments$;
    this.loading$ = this.appointmentService.loading$;
    this.error$ = this.appointmentService.error$;
    this.patients$ = this.patientService.patients$;
  }

  /** ngOnInit: loads the appointments, the patients (filter) and the counts. */
  ngOnInit(): void {
    this.appointmentService.getAppointments();
    this.patientService.getPatients();
    this.loadCounts();
  }

  private loadCounts(): void {
    this.statuses.forEach((status) => {
      this.appointmentService.countByStatus(status).subscribe({
        next: (count) => (this.counts[status] = count),
        error: () => (this.counts[status] = null),
      });
    });
  }

  clearLoadError(): void {
    this.appointmentService.clearError();
  }

  /** Custom query: appointments of one patient. */
  onPatientFilterChange(): void {
    this.statusFilter = '';
    this.startDate = '';
    this.endDate = '';
    this.filterError = null;

    if (this.patientFilter === '') {
      this.appointmentService.getAppointments();
    } else {
      this.appointmentService.getAppointmentsByPatient(this.patientFilter);
    }
  }

  /** Custom query: appointments by status and date range. */
  applyStatusFilter(): void {
    if (this.statusFilter === '') {
      this.resetFilters();
      return;
    }

    if (!this.startDate || !this.endDate) {
      this.filterError = 'Please choose both a start date and an end date.';
      return;
    }

    this.filterError = null;
    this.patientFilter = '';
    this.appointmentService.findByStatusAndDateRange(this.statusFilter, this.startDate, this.endDate);
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.patientFilter = '';
    this.statusFilter = '';
    this.startDate = '';
    this.endDate = '';
    this.filterError = null;
    this.appointmentService.getAppointments();
  }

  askDelete(appointment: Appointment): void {
    this.pendingDelete = appointment;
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

    this.appointmentService.deleteAppointment(id).subscribe({
      next: () => {
        this.confirming = false;
        this.pendingDelete = null;
        this.deleteError = null;
        this.deleteSuccess = 'Appointment deleted.';
        this.loadCounts();
      },
      error: (message: string) => {
        this.confirming = false;
        this.pendingDelete = null;
        this.deleteError = message;
      },
    });
  }
}
