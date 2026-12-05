import { Pipe, PipeTransform } from '@angular/core';

/**
 * Custom pipe: computes the age in years from a "yyyy-MM-dd" date of birth.
 *
 * The built-in date pipe cannot calculate an age, so this transformation is
 * done by hand. It is used in the patient list and the patient detail view:
 *   {{ patient.dateOfBirth | age }}
 */
@Pipe({ name: 'age' })
export class AgePipe implements PipeTransform {
  transform(dateOfBirth: string | null | undefined): string {
    if (!dateOfBirth) {
      return 'Unknown';
    }

    const birth = new Date(dateOfBirth);
    if (isNaN(birth.getTime())) {
      return 'Unknown';
    }

    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }

    return age >= 0 ? `${age} years old` : 'Unknown';
  }
}
