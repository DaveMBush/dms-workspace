import { inject, Injectable } from '@angular/core';

import { NotificationService } from '../../shared/services/notification.service';
import { ProfileService } from './profile.service';

@Injectable({
  providedIn: 'root',
})
export class ProfileActionsService {
  private profileService = inject(ProfileService);
  private notification = inject(NotificationService);

  async changePassword(
    currentPassword: string,
    newPassword: string,
  ): Promise<boolean> {
    try {
      await this.profileService.changeUserPassword(
        currentPassword,
        newPassword,
      );
      this.notification.success('Password changed successfully');
      return true;
    } catch {
      this.notification.error('Password change failed. Please try again.');
      return false;
    }
  }

  async updateEmail(newEmail: string): Promise<boolean> {
    try {
      await this.profileService.updateEmail(newEmail);
      this.notification.info(
        'Please check your email for the verification code',
      );
      return true;
    } catch {
      this.notification.error('Email change failed. Please try again.');
      return false;
    }
  }

  async verifyEmailChange(verificationCode: string): Promise<boolean> {
    if (!verificationCode) {
      this.notification.warn('Please enter the verification code');
      return false;
    }

    try {
      await this.profileService.verifyEmailChange(verificationCode);
      this.notification.success('Email address updated successfully');
      return true;
    } catch {
      this.notification.error(
        'Email verification failed. Please check the code.',
      );
      return false;
    }
  }
}
