/**
 * Mirrors com.amine.clinic.model.Prescription
 * appointmentId is optional: a prescription may exist on its own.
 */
export interface Prescription {
  id?: number;
  appointmentId?: number;
  medication: string;
  dosage?: string;
  instructions: string;
  issuedDate?: string;
}
