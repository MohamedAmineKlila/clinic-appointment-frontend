import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

import { Prescription } from '../../model/prescription';
import { Appointment } from '../../model/appointment';
import { PrescriptionService } from '../../service/prescription.service';
import { AppointmentService } from '../../service/appointment.service';
import { Alert } from '../alert/alert';

/** Add / edit view for a prescription (reactive form). */
@Component({
  selector: 'app-prescription-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, Alert],
  templateUrl: './prescription-form.html',
})
export class PrescriptionForm implements OnInit {
  form: FormGroup;
  id: number | null = null;
  loading = false;
  saving = false;
  errorMessage: string | null = null;
  appointments$: Observable<Appointment[]>;
  appointments: Appointment[] = [];

  constructor(
    private fb: FormBuilder,
    private prescriptionService: PrescriptionService,
    private appointmentService: AppointmentService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      appointmentId: [null],
      medication: ['', [Validators.required, Validators.maxLength(200)]],
      dosage: ['', [Validators.maxLength(200)]],
      instructions: ['', [Validators.required, Validators.maxLength(1000)]],
      issuedDate: [''],
    });

    this.appointments$ = this.appointmentService.appointments$;
  }

  get pageTitle(): string {
    return this.id ? 'Edit Prescription' : 'Add Prescription';
  }

  get appointmentId() {
    return this.form.get('appointmentId')!;
  }

  get medication() {
    return this.form.get('medication')!;
  }

  get dosage() {
    return this.form.get('dosage')!;
  }

  get instructions() {
    return this.form.get('instructions')!;
  }

  get issuedDate() {
    return this.form.get('issuedDate')!;
  }

  /** ngOnInit: loads the appointments, then the prescription when editing. */
  ngOnInit(): void {
    this.appointmentService.getAppointments();
    this.prescriptionService.getPrescriptions();

    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      return;
    }

    this.id = Number(idParam);
    this.loading = true;

    this.prescriptionService.getPrescription(this.id).subscribe({
      next: (prescription) => {
        this.form.patchValue({
          appointmentId: prescription.appointmentId ?? null,
          medication: prescription.medication,
          dosage: prescription.dosage ?? '',
          instructions: prescription.instructions,
          issuedDate: prescription.issuedDate ?? '',
        });
        this.loading = false;
      },
      error: (message: string) => {
        this.errorMessage = message;
        this.loading = false;
      },
    });
  }

  appointmentLabel(appointment: Appointment): string {
    return `#${appointment.id} - ${appointment.patientName} - ${appointment.appointmentDateTime}`;
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.errorMessage = null;

    const payload: Prescription = {
      appointmentId: this.form.value.appointmentId ?? undefined,
      medication: this.form.value.medication?.trim(),
      dosage: this.form.value.dosage?.trim() || undefined,
      instructions: this.form.value.instructions?.trim(),
      issuedDate: this.form.value.issuedDate || undefined,
    };

    const request$ =
      this.id !== null
        ? this.prescriptionService.updatePrescription(this.id, payload)
        : this.prescriptionService.addPrescription(payload);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/prescriptions']);
      },
      error: (message: string) => {
        // The backend rejects a second prescription for the same appointment:
        // the form keeps its values and shows the message.
        this.saving = false;
        this.errorMessage = message;
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/prescriptions']);
  }
}
