import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import {
  AlertController,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  createOutline,
  helpCircleOutline,
  keyOutline,
  logOutOutline,
  notificationsOutline,
  schoolOutline,
  settingsOutline,
  speedometerOutline,
  trophyOutline,
} from 'ionicons/icons';
import { LEVELS, Stats, User } from '../../core/models/api.models';
import { AuthService } from '../../core/services/auth.service';
import { LearningService } from '../../core/services/learning.service';
import { SessionStore } from '../../core/services/session.store';
import { Toaster, errorMessage, initials } from '../../core/utils/ui';
import { WeeklyChartComponent } from '../../shared/weekly-chart.component';

@Component({
  selector: 'app-profile',
  imports: [
    DatePipe,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardContent,
    IonList,
    IonListHeader,
    IonItem,
    IonLabel,
    IonIcon,
    IonNote,
    IonSelect,
    IonSelectOption,
    WeeklyChartComponent,
  ],
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
})
export class ProfilePage {
  private readonly auth = inject(AuthService);
  private readonly learning = inject(LearningService);
  private readonly alerts = inject(AlertController);
  private readonly router = inject(Router);
  private readonly toaster = inject(Toaster);
  readonly session = inject(SessionStore);

  readonly stats = signal<Stats | null>(null);
  readonly levels = LEVELS;
  readonly goals = [10, 20, 30, 50];
  readonly initials = computed(() => initials(this.session.user()?.name));

  constructor() {
    addIcons({
      createOutline,
      keyOutline,
      logOutOutline,
      trophyOutline,
      helpCircleOutline,
      speedometerOutline,
      schoolOutline,
      notificationsOutline,
      settingsOutline,
    });
  }

  ionViewWillEnter() {
    void this.load();
  }

  private async load() {
    try {
      const [stats] = await Promise.all([this.learning.stats(), this.auth.refreshUser()]);
      this.stats.set(stats);
    } catch (err) {
      await this.toaster.error(err);
    }
  }

  async update(changes: Partial<Pick<User, 'name' | 'level' | 'dailyGoal'>>) {
    try {
      await this.auth.updateProfile(changes);
      await this.toaster.show('Profile updated', 'success');
    } catch (err) {
      await this.toaster.error(err);
    }
  }

  async editName() {
    const alert = await this.alerts.create({
      header: 'Your name',
      inputs: [{ name: 'name', type: 'text', value: this.session.user()?.name, attributes: { maxlength: 60 } }],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Save',
          handler: (data: { name: string }) => {
            if (data.name.trim().length < 2) {
              void this.toaster.show('Name must be at least 2 characters', 'danger');
              return false;
            }
            void this.update({ name: data.name.trim() });
            return true;
          },
        },
      ],
    });
    await alert.present();
  }

  async changePassword() {
    const alert = await this.alerts.create({
      header: 'Change password',
      inputs: [
        { name: 'current', type: 'password', placeholder: 'Current password' },
        { name: 'next', type: 'password', placeholder: 'New password (min. 8, letter + number)' },
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Change',
          handler: async (data: { current: string; next: string }) => {
            try {
              await this.auth.changePassword(data.current, data.next);
              await this.toaster.show('Password changed', 'success');
              return true;
            } catch (err) {
              alert.message = errorMessage(err);
              return false;
            }
          },
        },
      ],
    });
    await alert.present();
  }

  async logout() {
    const alert = await this.alerts.create({
      header: 'Sign out?',
      message: 'Bis bald! Your progress is saved to your account.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Sign out', role: 'destructive', handler: () => void this.doLogout() },
      ],
    });
    await alert.present();
  }

  private async doLogout() {
    await this.auth.logout();
    await this.router.navigateByUrl('/welcome', { replaceUrl: true });
  }
}
