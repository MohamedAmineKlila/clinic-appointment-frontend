/** Mirrors com.amine.clinic.model.AppointmentStatus */
export type AppointmentStatus = 'BOOKED' | 'COMPLETED' | 'CANCELLED';

/** Options offered by the status select boxes (same order as the enum). */
export const APPOINTMENT_STATUSES: AppointmentStatus[] = [
  'BOOKED',
  'COMPLETED',
  'CANCELLED',
];
