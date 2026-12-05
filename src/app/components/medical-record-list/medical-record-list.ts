import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { MedicalRecord } from '../../model/medical-record';
import { Patient } from '../../model/patient';
import { MedicalRecordService } from '../../service/medical-record.service';
import { PatientService } from '../../service/patient.service';
import { SearchPipe } from '../../pipe/search.pipe';
import { Alert } from '../alert/alert';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-medical-record-list',
  imports: [CommonModule, FormsModule, RouterLink, SearchPipe, Alert, ConfirmDialog],
  templateUrl: './medical-record-list.html',
})
export class MedicalRecordList implements OnInit {
  records$: Observable<MedicalRecord[]>;
  loading$: Observable<boolean>;
  error$: Observable<string | null>;

  /** Records only expose `patientId`, the names come from /api/patients. */
  patients: Patient[] = [];

  searchTerm = '';
  deleteSuccess: string | null = null;
  deleteError: string | null = null;
  confirming = false;
  pendingDelete: MedicalRecord | null = null;

  constructor(
    private medicalRecordService: MedicalRecordService,
    private patientService: PatientService,
    private destroyRef: DestroyRef
  ) {
    this.records$ = this.medicalRecordService.records$;
    this.loading$ = this.medicalRecordService.loading$;
    this.error$ = this.medicalRecordService.error$;

    // takeUntilDestroyed: the subscription ends with the component, so no
    // request can update a destroyed view.
    this.patientService.patients$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((patients) => (this.patients = patients));
  }

  /** ngOnInit: loads the records and the patients used to display names. */
  ngOnInit(): void {
    this.medicalRecordService.getMedicalRecords();
    this.patientService.getPatients();
  }

  clearLoadError(): void {
    this.medicalRecordService.clearError();
  }

  patientName(patientId?: number): string {
    const patient = this.patients.find((p) => p.id === patientId);
    return patient ? `${patient.firstName} ${patient.lastName}` : `Patient #${patientId}`;
  }

  askDelete(record: MedicalRecord): void {
    this.pendingDelete = record;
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

    this.medicalRecordService.deleteMedicalRecord(id).subscribe({
      next: () => {
        this.confirming = false;
        this.pendingDelete = null;
        this.deleteError = null;
        this.deleteSuccess = 'Medical record deleted.';
      },
      error: (message: string) => {
        this.confirming = false;
        this.pendingDelete = null;
        this.deleteError = message;
      },
    });
  }
}
