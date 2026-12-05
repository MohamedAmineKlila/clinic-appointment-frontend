import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Prescription } from '../../model/prescription';
import { PrescriptionService } from '../../service/prescription.service';
import { Alert } from '../alert/alert';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';

/** Details view of a single prescription. */
@Component({
  selector: 'app-prescription-detail',
  imports: [CommonModule, RouterLink, Alert, ConfirmDialog],
  templateUrl: './prescription-detail.html',
})
export class PrescriptionDetail implements OnInit {
  prescription: Prescription | null = null;
  id: number;
  loading = true;
  errorMessage: string | null = null;
  deleteError: string | null = null;
  confirming = false;

  constructor(
    private prescriptionService: PrescriptionService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
  }

  /** ngOnInit: loads the prescription identified by the route parameter. */
  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.prescriptionService.getPrescription(this.id).subscribe({
      next: (prescription) => {
        this.prescription = prescription;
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
    this.prescriptionService.deletePrescription(this.id).subscribe({
      next: () => this.router.navigate(['/prescriptions']),
      error: (message: string) => {
        this.confirming = false;
        this.deleteError = message;
      },
    });
  }
}
