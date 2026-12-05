import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Observable, Subscription } from 'rxjs';

import { Appointment } from '../../model/appointment';
import { APPOINTMENT_STATUSES, AppointmentStatus } from '../../model/appointment-status';
import { Doctor } from '../../model/doctor';
import { Patient } from '../../model/patient';
import { AppointmentService } from '../../service/appointment.service';
import { DoctorService } from '../../service/doctor.service';
import { PatientService } from '../../service/patient.service';
import { Alert } from '../alert/alert';

/**
 * Book / edit view for an appointment (reactive form).
 * Besides the CRUD call, it uses two custom backend queries:
 *   GET /api/doctors                      -> doctor dropdown
 *   GET /api/appointments/doctor/{id}/date/{date}
 *        -> warns the user when the doctor already works that day.
 */
@Component({
  selector: 'app-appointment-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, Alert],
  templateUrl: './appointment-form.html',
})
export class AppointmentForm implements OnInit, OnDestroy {
  form: FormGroup;
  id: number | null = null;
  loading = false;
  saving = false;
  errorMessage: string | null = null;
  infoMessage: string | null = null;
  statuses: AppointmentStatus[] = APPOINTMENT_STATUSES;
  doctors$: Observable<Doctor[]>;
  patients$: Observable<Patient[]>;

  /** Local "yyyy-MM-ddTHH:mm" of now, used to reject past appointments. */
  private readonly nowLocal: string;

  private availabilitySub?: Subscription;

  constructor(
    private fb: FormBuilder,
    private appointmentService: AppointmentService,
    private doctorService: DoctorService,
    private patientService: PatientService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, '0');
    this.nowLocal = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;

    this.form = this.fb.group({
      doctorId: [null, Validators.required],
      patientId: [null, Validators.required],
      appointmentDateTime: ['', [Validators.required, this.notInPast.bind(this)]],
      reason: ['', [Validators.required, Validators.maxLength(300)]],
      status: ['BOOKED', Validators.required],
    });

    this.doctors$ = this.doctorService.doctors$;
    this.patients$ = this.patientService.patients$;
  }

  get pageTitle(): string {
    return this.id ? 'Edit Appointment' : 'Book Appointment';
  }

  get doctorId() {
    return this.form.get('doctorId')!;
  }

  get patientId() {
    return this.form.get('patientId')!;
  }

  get appointmentDateTime() {
    return this.form.get('appointmentDateTime')!;
  }

  get reason() {
    return this.form.get('reason')!;
  }

  get status() {
    return this.form.get('status')!;
  }

  /** The appointment date must be in the future (backend @Future rule). */
  private notInPast(control: AbstractControl): ValidationErrors | null {
    const value: string = control.value;
    if (!value) {
      return null;
    }
    return value <= this.nowLocal ? { pastDate: true } : null;
  }

  /**
   * ngOnInit: loads the dropdown data, watches the form to warn about an
   * already busy doctor, and loads the appointment when editing.
   */
  ngOnInit(): void {
    this.doctorService.getDoctors();
    this.patientService.getPatients();

    this.availabilitySub = this.form.valueChanges.subscribe(() => this.checkDoctorAvailability());

    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      return;
    }

    this.id = Number(idParam);
    this.loading = true;

    this.appointmentService.getAppointment(this.id).subscribe({
      next: (appointment) => {
        this.form.patchValue({
          doctorId: appointment.doctorId,
          patientId: appointment.patientId,
          appointmentDateTime: this.toLocalInput(appointment.appointmentDateTime),
          reason: appointment.reason,
          status: appointment.status,
        });
        this.loading = false;
        this.checkDoctorAvailability();
      },
      error: (message: string) => {
        this.errorMessage = message;
        this.loading = false;
      },
    });
  }

  /** ngOnDestroy: stops watching the form so no request outlives the view. */
  ngOnDestroy(): void {
    this.availabilitySub?.unsubscribe();
  }

  /** Custom query: how many appointments does that doctor already have that day? */
  private checkDoctorAvailability(): void {
    const doctorId: number | null = this.form.value.doctorId;
    const dateTime: string | null = this.form.value.appointmentDateTime;

    if (!doctorId || !dateTime) {
      this.infoMessage = null;
      return;
    }

    const date = dateTime.substring(0, 10);
    this.appointmentService.getAppointmentsByDoctorAndDate(doctorId, date).subscribe({
      next: (appointments) => {
        const others = this.id
          ? appointments.filter((appointment) => appointment.id !== this.id)
          : appointments;

        this.infoMessage =
          others.length > 0
            ? `This doctor already has ${others.length} appointment(s) on ${date}. The slot must not clash exactly.`
            : null;
      },
      error: () => (this.infoMessage = null),
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.errorMessage = null;

    const rawDateTime: string = this.form.value.appointmentDateTime;
    const payload: Appointment = {
      doctorId: this.form.value.doctorId,
      patientId: this.form.value.patientId,
      appointmentDateTime: rawDateTime.length === 16 ? `${rawDateTime}:00` : rawDateTime,
      reason: this.form.value.reason?.trim(),
      status: this.form.value.status,
    };

    const request$ =
      this.id !== null
        ? this.appointmentService.updateAppointment(this.id, payload)
        : this.appointmentService.addAppointment(payload);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.router.navigate(['/appointments']);
      },
      error: (message: string) => {
        // Conflict on the slot (HTTP 409) or validation error (HTTP 400):
        // the message from the backend is displayed and the form keeps its
        // values so the user can pick another time.
        this.saving = false;
        this.errorMessage = message;
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/appointments']);
  }

  /** "2026-11-15T09:00:00" -> "2026-11-15T09:00" for <input type="datetime-local">. */
  private toLocalInput(dateTime: string): string {
    return dateTime && dateTime.length >= 16 ? dateTime.substring(0, 16) : dateTime;
  }
}
