import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';

/**
 * Reusable message banner (success or error).
 *
 * Component communication:
 *  - @Input  message : the parent (list or form) passes the text to display,
 *  - @Input  type    : the parent chooses the Bootstrap alert style,
 *  - @Output dismissed : the child notifies the parent that it was closed.
 *
 * Lifecycle hooks:
 *  - ngOnChanges restarts the auto-dismiss timer whenever a new message
 *    arrives (the same component is reused by the parent),
 *  - ngOnDestroy clears that timer so a destroyed component never fires.
 */
@Component({
  selector: 'app-alert',
  imports: [CommonModule],
  templateUrl: './alert.html',
})
export class Alert implements OnChanges, OnDestroy {
  @Input() message: string | null = null;
  @Input() type: 'success' | 'danger' | 'info' | 'warning' = 'danger';
  @Output() dismissed = new EventEmitter<void>();

  private timer?: ReturnType<typeof setTimeout>;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['message'] && this.message) {
      this.startTimer();
    }
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
  }

  dismiss(): void {
    clearTimeout(this.timer);
    this.dismissed.emit();
  }

  private startTimer(): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.dismiss(), 6000);
  }
}
