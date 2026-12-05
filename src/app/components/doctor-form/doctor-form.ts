import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

import { Doctor } from '../../model/doctor';
import { Specialty } from '../../model/specialty';
import { DoctorService } from '../../service/doctor.service';
import { SpecialtyService } from '../../service/specialty.service';
import { Alert } from '../alert/alert';

/** Add / edit view for a doctor (reactive form). */
@Component({
  selector: 'app-doctor-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, Alert],
  templateUrl: './doctor-form.html',
})
export class DoctorForm implements OnInit {
  form: FormGroup;
  id: number | null = null;
  loading = false;
  saving = false;
  errorMessage: string | null = null;
  specialties$: Observable<Specialty[]>;

  constructor(
    private fb: FormBuilder,
    private doctorService: DoctorService,
    private specialtyService: SpecialtyService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      firstName: ['', [Validators.required, Validators.maxLength(80)]],
      lastName: ['', [Validators.required, Validators.maxLength(80)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(120)]],
      phone: ['', [Validators.required, Validators.maxLength(20), Validators.pattern(/^[0-9+()\- ]{6,20}$/)]],
      licenseNumber: ['', [Validators.maxLength(150)]],
      specialtyId: [null, Validators.required],
    });
    this.specialties$ = this.specialtyService.specialties$;
  }

  get pageTitle(): string {
    return this.id ? 'Edit Doctor' : 'Add Doctor';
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

  get licenseNumber() {
    return this.form.get('licenseNumber')!;
  }

  get specialtyId() {
    return this.form.get('specialtyId')!;
  }

  /** ngOnInit: loads the specialties (dropdown) and the doctor when editing. */
  ngOnInit(): void {
    this.specialtyService.getSpecialties();

    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      return;
    }

    this.id = Number(idParam);
    this.loading = true;

    this.doctorService.getDoctor(this.id).subscribe({
      next: (doctor) => {
        this.form.patchValue({
          firstName: doctor.firstName,
          lastName: doctor.lastName,
          email: doctor.email,
          phone: doctor.phone,
          licenseNumber: doctor.licenseNumber ?? '',
          specialtyId: doctor.specialtyId ?? null,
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

    const payload: Doctor = {
      firstName: this.form.value.firstName?.trim(),
      lastName: this.form.value.lastName?.trim(),
      email: this.form.value.email?.trim(),
      phone: this.form.value.phone?.trim(),
      licenseNumber: this.form.value.licenseNumber?.trim() || undefined,
      specialtyId: this.form.value.specialtyId,
    };

    const request$ =
      this.id !== null
        ? this.doctorService.updateDoctor(this.id, payload)
        : this.doctorService.addDoctor(payload);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/doctors']);
      },
      error: (message: string) => {
        // Duplicate email => HTTP 409, the message from the backend is shown
        // and the form keeps the values entered by the user.
        this.saving = false;
        this.errorMessage = message;
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/doctors']);
  }
}
