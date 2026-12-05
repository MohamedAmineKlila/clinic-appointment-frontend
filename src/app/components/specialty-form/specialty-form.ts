import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Specialty } from '../../model/specialty';
import { SpecialtyService } from '../../service/specialty.service';
import { Alert } from '../alert/alert';

/**
 * Add / edit view for a specialty (reactive form, Chapter 5).
 * The route parameter tells which mode is active:
 *   /specialties/new       -> create
 *   /specialties/:id/edit  -> load the specialty then update it
 */
@Component({
  selector: 'app-specialty-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, Alert],
  templateUrl: './specialty-form.html',
})
export class SpecialtyForm implements OnInit {
  form: FormGroup;
  id: number | null = null;
  loading = false;
  saving = false;
  errorMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private specialtyService: SpecialtyService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(80)]],
      description: ['', [Validators.maxLength(300)]],
    });
  }

  get pageTitle(): string {
    return this.id ? 'Edit Specialty' : 'Add Specialty';
  }

  get name() {
    return this.form.get('name')!;
  }

  get description() {
    return this.form.get('description')!;
  }

  /** ngOnInit: reads the route to decide between "create" and "edit". */
  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      return;
    }

    this.id = Number(idParam);
    this.loading = true;

    this.specialtyService.getSpecialty(this.id).subscribe({
      next: (specialty) => {
        this.form.patchValue({
          name: specialty.name,
          description: specialty.description ?? '',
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

    const payload: Specialty = {
      name: this.form.value.name?.trim(),
      description: this.form.value.description?.trim() || undefined,
    };

    const request$ =
      this.id !== null
        ? this.specialtyService.updateSpecialty(this.id, payload)
        : this.specialtyService.addSpecialty(payload);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/specialties']);
      },
      error: (message: string) => {
        // The form keeps its values so the user can correct the data.
        this.saving = false;
        this.errorMessage = message;
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/specialties']);
  }
}
