import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

import { Patient } from '../../model/patient';
import { PatientService } from '../../service/patient.service';
import { AgePipe } from '../../pipe/age.pipe';
import { SearchPipe } from '../../pipe/search.pipe';
import { Alert } from '../alert/alert';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-patient-list',
  imports: [CommonModule, FormsModule, RouterLink, AgePipe, SearchPipe, Alert, ConfirmDialog],
  templateUrl: './patient-list.html',
})
export class PatientList implements OnInit {
  patients$: Observable<Patient[]>;
  loading$: Observable<boolean>;
  error$: Observable<string | null>;

  searchTerm = '';
  deleteSuccess: string | null = null;
  deleteError: string | null = null;
  confirming = false;
  pendingDelete: Patient | null = null;

  constructor(private patientService: PatientService) {
    this.patients$ = this.patientService.patients$;
    this.loading$ = this.patientService.loading$;
    this.error$ = this.patientService.error$;
  }

  /** ngOnInit: loads the patients when the view is created. */
  ngOnInit(): void {
    this.patientService.getPatients();
  }

  clearLoadError(): void {
    this.patientService.clearError();
  }

  askDelete(patient: Patient): void {
    this.pendingDelete = patient;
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

    this.patientService.deletePatient(id).subscribe({
      next: () => {
        this.confirming = false;
        this.pendingDelete = null;
        this.deleteError = null;
        this.deleteSuccess = `Patient ${name} deleted.`;
      },
      error: (message: string) => {
        // A patient that still owns appointments cannot be deleted (HTTP 409
        // or 500 from the backend): the list is left untouched and the message
        // explains what happened.
        this.confirming = false;
        this.pendingDelete = null;
        this.deleteError = message;
      },
    });
  }
}
