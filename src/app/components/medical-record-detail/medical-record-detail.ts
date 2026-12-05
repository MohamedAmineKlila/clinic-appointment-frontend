import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { MedicalRecord } from '../../model/medical-record';
import { Patient } from '../../model/patient';
import { MedicalRecordService } from '../../service/medical-record.service';
import { PatientService } from '../../service/patient.service';
import { Alert } from '../alert/alert';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';

/** Details view of a single medical record. */
@Component({
  selector: 'app-medical-record-detail',
  imports: [CommonModule, RouterLink, Alert, ConfirmDialog],
  templateUrl: './medical-record-detail.html',
})
export class MedicalRecordDetail implements OnInit {
  record: MedicalRecord | null = null;
  id: number;
  loading = true;
  errorMessage: string | null = null;
  deleteError: string | null = null;
  confirming = false;
  patients: Patient[] = [];

  constructor(
    private medicalRecordService: MedicalRecordService,
    private patientService: PatientService,
    private route: ActivatedRoute,
    private router: Router,
    private destroyRef: DestroyRef
  ) {
    this.id = Number(this.route.snapshot.paramMap.get('id'));

    this.patientService.patients$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((patients) => (this.patients = patients));
  }

  /** ngOnInit: loads the record and the patients (to show the name). */
  ngOnInit(): void {
    this.patientService.getPatients();
    this.load();
  }

  load(): void {
    this.loading = true;
    this.medicalRecordService.getMedicalRecord(this.id).subscribe({
      next: (record) => {
        this.record = record;
        this.loading = false;
      },
      error: (message: string) => {
        this.errorMessage = message;
        this.loading = false;
      },
    });
  }

  get patientName(): string {
    const patient = this.patients.find((p) => p.id === this.record?.patientId);
    return patient ? `${patient.firstName} ${patient.lastName}` : `Patient #${this.record?.patientId}`;
  }

  askDelete(): void {
    this.confirming = true;
  }

  cancelDelete(): void {
    this.confirming = false;
  }

  deleteConfirmed(): void {
    this.medicalRecordService.deleteMedicalRecord(this.id).subscribe({
      next: () => this.router.navigate(['/medical-records']),
      error: (message: string) => {
        this.confirming = false;
        this.deleteError = message;
      },
    });
  }
}
