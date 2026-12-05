import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

import { Specialty } from '../../model/specialty';
import { SpecialtyService } from '../../service/specialty.service';
import { SearchPipe } from '../../pipe/search.pipe';
import { Alert } from '../alert/alert';
import { ConfirmDialog } from '../confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-specialty-list',
  imports: [CommonModule, FormsModule, RouterLink, SearchPipe, Alert, ConfirmDialog],
  templateUrl: './specialty-list.html',
})
export class SpecialtyList implements OnInit {
  specialties$: Observable<Specialty[]>;
  loading$: Observable<boolean>;
  error$: Observable<string | null>;

  searchTerm = '';
  deleteSuccess: string | null = null;
  deleteError: string | null = null;
  confirming = false;
  pendingDelete: Specialty | null = null;

  constructor(private specialtyService: SpecialtyService) {
    this.specialties$ = this.specialtyService.specialties$;
    this.loading$ = this.specialtyService.loading$;
    this.error$ = this.specialtyService.error$;
  }

  /** ngOnInit: the list is loaded once when the view is created. */
  ngOnInit(): void {
    this.specialtyService.getSpecialties();
  }

  clearLoadError(): void {
    this.specialtyService.clearError();
  }

  askDelete(specialty: Specialty): void {
    this.pendingDelete = specialty;
    this.confirming = true;
  }

  cancelDelete(): void {
    this.confirming = false;
    this.pendingDelete = null;
  }

  deleteConfirmed(): void {
    if (!this.pendingDelete?.id) {
      this.cancelDelete();
      return;
    }

    const id = this.pendingDelete.id;
    const name = this.pendingDelete.name;

    this.specialtyService.deleteSpecialty(id).subscribe({
      next: () => {
        this.confirming = false;
        this.pendingDelete = null;
        this.deleteError = null;
        this.deleteSuccess = `Specialty "${name}" deleted.`;
      },
      error: (message: string) => {
        // The dialog closes and the list is untouched: the UI stays consistent.
        this.confirming = false;
        this.pendingDelete = null;
        this.deleteError = message;
      },
    });
  }
}
