import { inject, Injectable } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

import { SessionWarningComponent } from '../components/session-warning/session-warning';

@Injectable({
  providedIn: 'root',
})
export class SessionWarningService {
  private dialog = inject(MatDialog);
  private dialogRef: MatDialogRef<SessionWarningComponent> | null = null;

  showWarning(): void {
    if (this.dialogRef !== null) {
      return;
    }

    this.dialogRef = this.dialog.open(SessionWarningComponent, {
      width: '400px',
      disableClose: true,
      panelClass: 'session-warning-dialog',
    });

    const context = this;
    this.dialogRef.afterClosed().subscribe(function onClose() {
      context.dialogRef = null;
    });
  }

  hideWarning(): void {
    if (this.dialogRef !== null) {
      this.dialogRef.close();
      this.dialogRef = null;
    }
  }
}
