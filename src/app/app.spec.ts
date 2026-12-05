import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the navigation links of every entity', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.navbar-brand')?.textContent).toContain(
      'Clinic Appointment Management System'
    );

    const links = Array.from(compiled.querySelectorAll('a.nav-link')).map((a) =>
      a.getAttribute('href')
    );
    expect(links).toEqual([
      '/specialties',
      '/doctors',
      '/patients',
      '/appointments',
      '/medical-records',
      '/prescriptions',
    ]);
  });
});
