/**
 * Mirrors com.amine.clinic.model.Doctor
 *
 * The backend exposes the specialty as a flat pair of fields
 * (specialtyId is writable, specialtyName is read-only) instead of a
 * nested object, so the Angular model uses the very same contract.
 */
export interface Doctor {
  id?: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  licenseNumber?: string;
  specialtyId?: number;
  specialtyName?: string;
}
