import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Doctor } from '../../model/doctor';
import { DoctorService } from '../../service/doctor.service';
import { Alert } from '../alert/alert';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';

/** Details view of a single doctor. */
@Component({
  selector: 'app-doctor-detail',
  imports: [CommonModule, RouterLink, Alert, ConfirmDialog],
  templateUrl: './doctor-detail.html',
})
export class DoctorDetail implements OnInit {
  doctor: Doctor | null = null;
  id: number;
  loading = true;
  errorMessage: string | null = null;
  deleteError: string | null = null;
  confirming = false;

  constructor(
    private doctorService: DoctorService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
  }

  /** ngOnInit: loads the doctor identified by the route parameter. */
  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.doctorService.getDoctor(this.id).subscribe({
      next: (doctor) => {
        this.doctor = doctor;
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
    this.doctorService.deleteDoctor(this.id).subscribe({
      next: () => this.router.navigate(['/doctors']),
      error: (message: string) => {
        this.confirming = false;
        this.deleteError = message;
      },
    });
  }
}
