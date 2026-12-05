import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Specialty } from '../../model/specialty';
import { SpecialtyService } from '../../service/specialty.service';
import { Alert } from '../alert/alert';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';

/** Details view of a single specialty. */
@Component({
  selector: 'app-specialty-detail',
  imports: [CommonModule, RouterLink, Alert, ConfirmDialog],
  templateUrl: './specialty-detail.html',
})
export class SpecialtyDetail implements OnInit {
  specialty: Specialty | null = null;
  id: number;
  loading = true;
  errorMessage: string | null = null;
  deleteError: string | null = null;
  confirming = false;

  constructor(
    private specialtyService: SpecialtyService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
  }

  /** ngOnInit: loads the specialty identified by the route parameter. */
  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.specialtyService.getSpecialty(this.id).subscribe({
      next: (specialty) => {
        this.specialty = specialty;
        this.loading = false;
      },
      error: (message: string) => {
        // 404 => "The requested resource does not exist."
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
    this.specialtyService.deleteSpecialty(this.id).subscribe({
      next: () => this.router.navigate(['/specialties']),
      error: (message: string) => {
        this.confirming = false;
        this.deleteError = message;
      },
    });
  }
}
