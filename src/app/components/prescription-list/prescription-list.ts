import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { Prescription } from '../../model/prescription';
import { Appointment } from '../../model/appointment';
import { PrescriptionService } from '../../service/prescription.service';
import { AppointmentService } from '../../service/appointment.service';
import { SearchPipe } from '../../pipe/search.pipe';
import { Alert } from '../alert/alert';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-prescription-list',
  imports: [CommonModule, FormsModule, RouterLink, SearchPipe, Alert, ConfirmDialog],
  templateUrl: './prescription-list.html',
})
export class PrescriptionList implements OnInit {
  prescriptions$: Observable<Prescription[]>;
  loading$: Observable<boolean>;
  error$: Observable<string | null>;

  /** Prescriptions only expose `appointmentId`, the details come from /api/appointments. */
  appointments: Appointment[] = [];

  searchTerm = '';
  deleteSuccess: string | null = null;
  deleteError: string | null = null;
  confirming = false;
  pendingDelete: Prescription | null = null;

  constructor(
    private prescriptionService: PrescriptionService,
    private appointmentService: AppointmentService,
    private destroyRef: DestroyRef
  ) {
    this.prescriptions$ = this.prescriptionService.prescriptions$;
    this.loading$ = this.prescriptionService.loading$;
    this.error$ = this.prescriptionService.error$;

    this.appointmentService.appointments$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((appointments) => (this.appointments = appointments));
  }

  /** ngOnInit: loads the prescriptions and the appointments (labels). */
  ngOnInit(): void {
    this.prescriptionService.getPrescriptions();
    this.appointmentService.getAppointments();
  }

  clearLoadError(): void {
    this.prescriptionService.clearError();
  }

  appointmentLabel(appointmentId?: number): string {
    if (!appointmentId) {
      return 'No linked appointment';
    }
    const appointment = this.appointments.find((a) => a.id === appointmentId);
    if (!appointment) {
      return `Appointment #${appointmentId}`;
    }
    return `#${appointment.id} - ${appointment.patientName} - ${appointment.appointmentDateTime}`;
  }

  askDelete(prescription: Prescription): void {
    this.pendingDelete = prescription;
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

    this.prescriptionService.deletePrescription(id).subscribe({
      next: () => {
        this.confirming = false;
        this.pendingDelete = null;
        this.deleteError = null;
        this.deleteSuccess = 'Prescription deleted.';
      },
      error: (message: string) => {
        this.confirming = false;
        this.pendingDelete = null;
        this.deleteError = message;
      },
    });
  }
}
