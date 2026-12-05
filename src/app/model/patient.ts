/**
 * Mirrors com.amine.clinic.model.Patient
 * dateOfBirth is serialized by Jackson as "yyyy-MM-dd" (LocalDate).
 */
export interface Patient {
  id?: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
}
