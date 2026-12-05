import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

/**
 * Confirmation dialog used before every delete.
 *
 * Component communication:
 *  - @Input message / title : the parent (the list) passes what is about to
 *    be deleted,
 *  - @Output confirmed / cancelled : the child tells the parent whether the
 *    user validated or aborted the deletion.
 */
@Component({
  selector: 'app-confirm-dialog',
  imports: [CommonModule],
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
  @Input() title = 'Confirm deletion';
  @Input() message = 'Are you sure you want to delete this item?';
  @Input() confirmLabel = 'Delete';
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  confirm(): void {
    this.confirmed.emit();
  }

  cancel(): void {
    this.cancelled.emit();
  }
}
