import { Routes } from '@angular/router';

import { SpecialtyList } from './components/specialty-list/specialty-list';
import { SpecialtyForm } from './components/specialty-form/specialty-form';
import { SpecialtyDetail } from './components/specialty-detail/specialty-detail';
import { DoctorList } from './components/doctor-list/doctor-list';
import { DoctorForm } from './components/doctor-form/doctor-form';
import { DoctorDetail } from './components/doctor-detail/doctor-detail';
import { PatientList } from './components/patient-list/patient-list';
import { PatientForm } from './components/patient-form/patient-form';
import { PatientDetail } from './components/patient-detail/patient-detail';
import { AppointmentList } from './components/appointment-list/appointment-list';
import { AppointmentForm } from './components/appointment-form/appointment-form';
import { AppointmentDetail } from './components/appointment-detail/appointment-detail';
import { MedicalRecordList } from './components/medical-record-list/medical-record-list';
import { MedicalRecordForm } from './components/medical-record-form/medical-record-form';
import { MedicalRecordDetail } from './components/medical-record-detail/medical-record-detail';
import { PrescriptionList } from './components/prescription-list/prescription-list';
import { PrescriptionForm } from './components/prescription-form/prescription-form';
import { PrescriptionDetail } from './components/prescription-detail/prescription-detail';

/**
 * Routes for the six resources of the DS1 backend.
 * Each resource exposes the four required views: list, add, edit and details.
 * The static "new" and the ":id/edit" routes are declared before ":id" so the
 * router never mistakes them for an identifier.
 */
export const routes: Routes = [
  // Specialties
  { path: 'specialties', component: SpecialtyList },
  { path: 'specialties/new', component: SpecialtyForm },
  { path: 'specialties/:id/edit', component: SpecialtyForm },
  { path: 'specialties/:id', component: SpecialtyDetail },

  // Doctors
  { path: 'doctors', component: DoctorList },
  { path: 'doctors/new', component: DoctorForm },
  { path: 'doctors/:id/edit', component: DoctorForm },
  { path: 'doctors/:id', component: DoctorDetail },

  // Patients
  { path: 'patients', component: PatientList },
  { path: 'patients/new', component: PatientForm },
  { path: 'patients/:id/edit', component: PatientForm },
  { path: 'patients/:id', component: PatientDetail },

  // Appointments
  { path: 'appointments', component: AppointmentList },
  { path: 'appointments/new', component: AppointmentForm },
  { path: 'appointments/:id/edit', component: AppointmentForm },
  { path: 'appointments/:id', component: AppointmentDetail },

  // Medical records
  { path: 'medical-records', component: MedicalRecordList },
  { path: 'medical-records/new', component: MedicalRecordForm },
  { path: 'medical-records/:id/edit', component: MedicalRecordForm },
  { path: 'medical-records/:id', component: MedicalRecordDetail },

  // Prescriptions
  { path: 'prescriptions', component: PrescriptionList },
  { path: 'prescriptions/new', component: PrescriptionForm },
  { path: 'prescriptions/:id/edit', component: PrescriptionForm },
  { path: 'prescriptions/:id', component: PrescriptionDetail },

  { path: '', redirectTo: '/appointments', pathMatch: 'full' },
  { path: '**', redirectTo: '/appointments' },
];
