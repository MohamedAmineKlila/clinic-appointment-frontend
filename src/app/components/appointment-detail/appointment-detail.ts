import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Appointment } from '../../model/appointment';
import { AppointmentService } from '../../service/appointment.service';
import { Alert } from '../alert/alert';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';

/** Details view of a single appointment. */
@Component({
  selector: 'app-appointment-detail',
  imports: [CommonModule, RouterLink, Alert, ConfirmDialog],
  templateUrl: './appointment-detail.html',
})
export class AppointmentDetail implements OnInit {
  appointment: Appointment | null = null;
  id: number;
  loading = true;
  errorMessage: string | null = null;
  deleteError: string | null = null;
  confirming = false;

  constructor(
    private appointmentService: AppointmentService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
  }

  /** ngOnInit: loads the appointment identified by the route parameter. */
  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.appointmentService.getAppointment(this.id).subscribe({
      next: (appointment) => {
        this.appointment = appointment;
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
    this.appointmentService.deleteAppointment(this.id).subscribe({
      next: () => this.router.navigate(['/appointments']),
      error: (message: string) => {
        this.confirming = false;
        this.deleteError = message;
      },
    });
  }
}
