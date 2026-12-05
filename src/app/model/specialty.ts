/**
 * Mirrors com.amine.clinic.model.Specialty
 * GET/POST/PUT /api/specialties  ->  { id, name, description }
 */
export interface Specialty {
  id?: number;
  name: string;
  description?: string;
}
