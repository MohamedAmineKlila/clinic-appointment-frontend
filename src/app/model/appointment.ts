import { AppointmentStatus } from './appointment-status';

/**
 * Mirrors com.amine.clinic.model.Appointment
 *
 * The backend keeps the entity flat in JSON:
 *  - doctorId / patientId are writable (they build the lazy references),
 *  - doctorName / patientName / prescriptionId are read-only display fields,
 *  - appointmentDateTime is a LocalDateTime ("yyyy-MM-ddTHH:mm:ss").
 */
export interface Appointment {
  id?: number;
  doctorId: number;
  patientId: number;
  appointmentDateTime: string;
  reason: string;
  status: AppointmentStatus;
  doctorName?: string;
  patientName?: string;
  prescriptionId?: number;
}
