import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { MedicalRecord } from '../../model/medical-record';
import { Patient } from '../../model/patient';
import { MedicalRecordService } from '../../service/medical-record.service';
import { PatientService } from '../../service/patient.service';
import { Alert } from '../alert/alert';

/**
 * Add / edit view for a medical record (reactive form).
 * A patient can own only one record, so patients that already have one are
 * disabled in the dropdown (except the patient of the record being edited).
 */
@Component({
  selector: 'app-medical-record-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, Alert],
  templateUrl: './medical-record-form.html',
})
export class MedicalRecordForm implements OnInit {
  form: FormGroup;
  id: number | null = null;
  loading = false;
  saving = false;
  errorMessage: string | null = null;
  infoMessage: string | null = null;
  patients$: Observable<Patient[]>;
  patients: Patient[] = [];
  /** Patients that already own a record and cannot create a second one. */
  usedPatientIds: number[] = [];

  constructor(
    private fb: FormBuilder,
    private medicalRecordService: MedicalRecordService,
    private patientService: PatientService,
    private route: ActivatedRoute,
    private router: Router,
    private destroyRef: DestroyRef
  ) {
    this.form = this.fb.group({
      patientId: [null, Validators.required],
      bloodType: ['', [Validators.maxLength(10)]],
      allergies: ['', [Validators.maxLength(1000)]],
      chronicConditions: ['', [Validators.maxLength(1000)]],
    });

    this.patients$ = this.patientService.patients$;
    this.patientService.patients$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((patients) => (this.patients = patients));

    this.medicalRecordService.records$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((records) => {
        this.usedPatientIds = records
          .filter((record) => record.id !== this.id)
          .map((record) => record.patientId);
      });
  }

  get pageTitle(): string {
    return this.id ? 'Edit Medical Record' : 'Add Medical Record';
  }

  get patientId() {
    return this.form.get('patientId')!;
  }

  get bloodType() {
    return this.form.get('bloodType')!;
  }

  get allergies() {
    return this.form.get('allergies')!;
  }

  get chronicConditions() {
    return this.form.get('chronicConditions')!;
  }

  /** ngOnInit: loads patients + records, then the record when editing. */
  ngOnInit(): void {
    this.patientService.getPatients();
    this.medicalRecordService.getMedicalRecords();

    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      return;
    }

    this.id = Number(idParam);
    this.loading = true;

    this.medicalRecordService.getMedicalRecord(this.id).subscribe({
      next: (record) => {
        this.form.patchValue({
          patientId: record.patientId,
          bloodType: record.bloodType ?? '',
          allergies: record.allergies ?? '',
          chronicConditions: record.chronicConditions ?? '',
        });
        this.loading = false;
      },
      error: (message: string) => {
        this.errorMessage = message;
        this.loading = false;
      },
    });
  }

  /** True when the dropdown has no patient left to choose. */
  get noPatientAvailable(): boolean {
    return this.patients.length > 0 && this.patients.every((p) => this.usedPatientIds.includes(p.id!));
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const patientId: number = this.form.value.patientId;
    if (this.id === null && this.usedPatientIds.includes(patientId)) {
      this.errorMessage = 'This patient already has a medical record (one record per patient).';
      return;
    }

    this.saving = true;
    this.errorMessage = null;

    const payload: MedicalRecord = {
      patientId,
      bloodType: this.form.value.bloodType?.trim() || undefined,
      allergies: this.form.value.allergies?.trim() || undefined,
      chronicConditions: this.form.value.chronicConditions?.trim() || undefined,
    };

    const request$ =
      this.id !== null
        ? this.medicalRecordService.updateMedicalRecord(this.id, payload)
        : this.medicalRecordService.addMedicalRecord(payload);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/medical-records']);
      },
      error: (message: string) => {
        // Backend rejects a second record for the same patient: the form keeps
        // its values and the message is displayed.
        this.saving = false;
        this.errorMessage = message;
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/medical-records']);
  }
}
