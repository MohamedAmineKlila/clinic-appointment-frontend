import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Patient } from '../../model/patient';
import { PatientService } from '../../service/patient.service';
import { Alert } from '../alert/alert';

/** Add / edit view for a patient (reactive form). */
@Component({
  selector: 'app-patient-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, Alert],
  templateUrl: './patient-form.html',
})
export class PatientForm implements OnInit {
  form: FormGroup;
  id: number | null = null;
  loading = false;
  saving = false;
  errorMessage: string | null = null;
  /** "yyyy-MM-dd" of today, used to reject future dates of birth. */
  today = new Date().toISOString().substring(0, 10);

  constructor(
    private fb: FormBuilder,
    private patientService: PatientService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      firstName: ['', [Validators.required, Validators.maxLength(80)]],
      lastName: ['', [Validators.required, Validators.maxLength(80)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(120)]],
      phone: ['', [Validators.required, Validators.maxLength(20), Validators.pattern(/^[0-9+()\- ]{6,20}$/)]],
      dateOfBirth: ['', [this.notInFuture]],
    });
  }

  /** A date of birth cannot be later than today. */
  private notInFuture(control: AbstractControl): ValidationErrors | null {
    const value: string = control.value;
    if (!value) {
      return null;
    }
    return value > new Date().toISOString().substring(0, 10) ? { futureDate: true } : null;
  }

  get pageTitle(): string {
    return this.id ? 'Edit Patient' : 'Add Patient';
  }

  get firstName() {
    return this.form.get('firstName')!;
  }

  get lastName() {
    return this.form.get('lastName')!;
  }

  get email() {
    return this.form.get('email')!;
  }

  get phone() {
    return this.form.get('phone')!;
  }

  get dateOfBirth() {
    return this.form.get('dateOfBirth')!;
  }

  /** ngOnInit: reads the route to decide between "create" and "edit". */
  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      return;
    }

    this.id = Number(idParam);
    this.loading = true;

    this.patientService.getPatient(this.id).subscribe({
      next: (patient) => {
        this.form.patchValue({
          firstName: patient.firstName,
          lastName: patient.lastName,
          email: patient.email,
          phone: patient.phone,
          dateOfBirth: patient.dateOfBirth ?? '',
        });
        this.loading = false;
      },
      error: (message: string) => {
        this.errorMessage = message;
        this.loading = false;
      },
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.errorMessage = null;

    const payload: Patient = {
      firstName: this.form.value.firstName?.trim(),
      lastName: this.form.value.lastName?.trim(),
      email: this.form.value.email?.trim(),
      phone: this.form.value.phone?.trim(),
      dateOfBirth: this.form.value.dateOfBirth || undefined,
    };

    const request$ =
      this.id !== null
        ? this.patientService.updatePatient(this.id, payload)
        : this.patientService.addPatient(payload);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/patients']);
      },
      error: (message: string) => {
        // Duplicate email => HTTP 409: the form keeps the entered values.
        this.saving = false;
        this.errorMessage = message;
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/patients']);
  }
}
