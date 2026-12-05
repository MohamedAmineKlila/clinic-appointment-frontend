import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Patient } from '../../model/patient';
import { PatientService } from '../../service/patient.service';
import { AgePipe } from '../../pipe/age.pipe';
import { Alert } from '../alert/alert';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';

/** Details view of a single patient. */
@Component({
  selector: 'app-patient-detail',
  imports: [CommonModule, RouterLink, AgePipe, Alert, ConfirmDialog],
  templateUrl: './patient-detail.html',
})
export class PatientDetail implements OnInit {
  patient: Patient | null = null;
  id: number;
  loading = true;
  errorMessage: string | null = null;
  deleteError: string | null = null;
  confirming = false;

  constructor(
    private patientService: PatientService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
  }

  /** ngOnInit: loads the patient identified by the route parameter. */
  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.patientService.getPatient(this.id).subscribe({
      next: (patient) => {
        this.patient = patient;
        this.loading = false;
      },
      error: (message: string) => {
        this.errorMessage = message;
        this.loading = false;
      },
    });
  }

  askDelete(): void {
    this.confirming = true;
  }

  cancelDelete(): void {
    this.confirming = false;
  }

  deleteConfirmed(): void {
    this.patientService.deletePatient(this.id).subscribe({
      next: () => this.router.navigate(['/patients']),
      error: (message: string) => {
        this.confirming = false;
        this.deleteError = message;
      },
    });
  }
}
