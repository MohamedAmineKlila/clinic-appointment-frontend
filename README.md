# Clinic Appointment Management System — Angular Frontend

## Business context

This Angular application is the **frontend (DS2)** of the Clinic Appointment Management
System whose REST API was built during **DS1** with Spring Boot.

The clinic uses the application to manage its operating data:

- **Specialties** — medical fields the clinic offers (Cardiology, Pediatrics, ...);
- **Doctors** — practitioners, each belonging to one specialty;
- **Patients** — people receiving care;
- **Appointments** — a doctor / patient / date-time / reason / status tuple, booked in the future;
- **Medical Records** — one record per patient (blood type, allergies, chronic conditions);
- **Prescriptions** — medication issued for an appointment (at most one per appointment).

The frontend consumes the existing REST API and implements the whole CRUD for the six
resources, together with the business rules enforced by the backend: unique e-mails,
one medical record per patient, one prescription per appointment, appointments in the
future and no conflicting appointment for a doctor at the same slot.

Any inconsistency between the frontend and the backend (data model, endpoints, data
types) is avoided by mirroring the API contract exactly: the models in `src/app/model/`
use the same flat JSON fields as the JPA entities (`specialtyId` / `specialtyName`,
`doctorId` / `doctorName`, `appointmentDateTime`, ...).

## Project structure

```
src/
├─ app/
│  ├─ components/            # one folder per view (list / form / detail)
│  │  ├─ alert/              # reusable banner (@Input message, @Output dismissed)
│  │  ├─ confirm-dialog/     # delete confirmation (@Input message, @Output confirmed)
│  │  ├─ specialty-list|form|detail/
│  │  ├─ doctor-list|form|detail/
│  │  ├─ patient-list|form|detail/
│  │  ├─ appointment-list|form|detail/
│  │  ├─ medical-record-list|form|detail/
│  │  └─ prescription-list|form|detail/
│  ├─ model/                 # TypeScript interfaces of the API entities
│  ├─ service/               # one HttpClient service per entity + api-error helper
│  ├─ pipe/                  # age.pipe.ts and search.pipe.ts (custom pipes)
│  ├─ app.routes.ts          # all routes
│  ├─ app.ts / app.html      # navbar + <router-outlet>
│  └─ app.config.ts          # router + HttpClient providers
├─ environments/             # backend connection configuration
└─ styles.css                # global styles (Bootstrap is loaded in angular.json)
```

## Angular routes

| Route | Component | View |
|---|---|---|
| `/specialties` | SpecialtyList | list + search |
| `/specialties/new` | SpecialtyForm | add |
| `/specialties/:id/edit` | SpecialtyForm | edit |
| `/specialties/:id` | SpecialtyDetail | details |
| `/doctors` | DoctorList | list + specialty / availability filters |
| `/doctors/new` | DoctorForm | add |
| `/doctors/:id/edit` | DoctorForm | edit |
| `/doctors/:id` | DoctorDetail | details |
| `/patients` | PatientList | list + search |
| `/patients/new` | PatientForm | add |
| `/patients/:id/edit` | PatientForm | edit |
| `/patients/:id` | PatientDetail | details |
| `/appointments` | AppointmentList | list + patient / status / date filters |
| `/appointments/new` | AppointmentForm | book |
| `/appointments/:id/edit` | AppointmentForm | edit |
| `/appointments/:id` | AppointmentDetail | details |
| `/medical-records` | MedicalRecordList | list + search |
| `/medical-records/new` | MedicalRecordForm | add |
| `/medical-records/:id/edit` | MedicalRecordForm | edit |
| `/medical-records/:id` | MedicalRecordDetail | details |
| `/prescriptions` | PrescriptionList | list + search |
| `/prescriptions/new` | PrescriptionForm | add |
| `/prescriptions/:id/edit` | PrescriptionForm | edit |
| `/prescriptions/:id` | PrescriptionDetail | details |
| `/` | redirect | → `/appointments` |
| `**` | redirect | → `/appointments` |

## Backend connection configuration

The Spring Boot API (DS1) runs on **`http://localhost:8081`**.

1. **Dev-server proxy** — `proxy.conf.json` (declared in `angular.json` under
   `serve.options.proxyConfig`) forwards every `/api` request to
   `http://localhost:8081`. The Angular services therefore use **relative** URLs
   (`/api/specialties`, ...), which keeps the app same-origin and requires **no CORS
   configuration on the backend**.
2. **Environment file** — `src/environments/environment.ts` holds the `apiBaseUrl`
   used by every service:

   ```ts
   export const environment = {
     production: false,
     apiBaseUrl: '',   // '' => same origin => proxy.conf.json
   };
   ```

   To call the backend directly instead of through the proxy, set
   `apiBaseUrl: 'http://localhost:8081'` and add
   `@CrossOrigin(origins = "http://localhost:4200")` to the Spring Boot controllers.

## How to run

1. Start MySQL and the backend (from the DS1 project folder):

   ```bash
   mvn spring-boot:run        # API on http://localhost:8081
   ```

2. Start the frontend:

   ```bash
   cd clinic-appointment-frontend
   npm install
   npm start                  # http://localhost:4200
   ```

3. Open <http://localhost:4200>.

## Features mapped to the assessment criteria

- **Routing and navigation** — list / add / edit / details routes for the six entities,
  `routerLink` navigation, redirect for unknown paths.
- **Data binding** — interpolation (`{{ }}`), property binding (`[disabled]`,
  `[class.is-invalid]`, `[routerLink]`), event binding (`(click)`, `(ngSubmit)`,
  `(ngModelChange)`) and two-way binding (`[(ngModel)]` in every search box and filter).
- **Directives** — structural `*ngFor` and `*ngIf` everywhere, attribute directives
  `ngClass` (status badges, alert styles) and `ngStyle` (status counters).
- **Component communication** — `@Input` / `@Output` / `EventEmitter` in
  `Alert` (parent passes the message, child notifies the dismissal) and in
  `ConfirmDialog` (parent passes what is about to be deleted, child notifies the
  confirmation or the cancellation of the deletion).
- **Pipes** — built-in `date`, `uppercase`; custom `age` (age from a date of birth)
  and `search` (filters a table by a search term).
- **Lifecycle hooks** — `ngOnInit` in every routed component (load data / read the
  route parameter), `ngOnChanges` + `ngOnDestroy` in `Alert` (restart and clear the
  auto-dismiss timer), `ngOnDestroy` in `AppointmentForm` (stop watching the form) and
  `takeUntilDestroyed` in the list components that subscribe to another service.
- **Forms** — reactive forms (`FormBuilder`, `FormGroup`) for the six entities with
  required fields, e-mail format, max lengths, phone pattern, future date checks,
  inline error messages and submission disabled while invalid.
- **Frontend–backend integration** — one `HttpClient` service per entity with full
  CRUD, `BehaviorSubject` lists refreshed after each mutation, custom backend queries
  (doctors by specialty, available doctors, appointments by patient, by status and
  date range, counts by status, appointments of a doctor on a date) and error handling:
  every failure is turned into a readable message (validation errors, 404 "resource
  does not exist", 409 conflicts, backend unreachable) while the form keeps its values
  and the list stays unchanged.
