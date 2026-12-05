/**
 * Mirrors com.amine.clinic.model.MedicalRecord
 * One record per patient: patientId is required and unique.
 */
export interface MedicalRecord {
  id?: number;
  patientId: number;
  bloodType?: string;
  allergies?: string;
  chronicConditions?: string;
}
