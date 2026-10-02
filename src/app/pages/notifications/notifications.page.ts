import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonNote,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { flame, handLeftOutline, informationCircleOutline, libraryOutline, ribbon, trashOutline } from 'ionicons/icons';
import { AppNotification } from '../../core/models/api.models';
import { NotificationsService } from '../../core/services/notifications.service';
import { Toaster } from '../../core/utils/ui';

const ICONS: Record<AppNotification['type'], { icon: string; color: string }> = {
  welcome: { icon: 'hand-left-outline', color: 'primary' },
  streak: { icon: 'flame', color: 'danger' },
  achievement: { icon: 'ribbon', color: 'warning' },
  course: { icon: 'library-outline', color: 'secondary' },
  info: { icon: 'information-circle-outline', color: 'medium' },
};

@Component({
  selector: 'app-notifications',
  imports: [
    DatePipe,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonButton,
    IonContent,
    IonList,
    IonItemSliding,
    IonItem,
    IonItemOptions,
    IonItemOption,
    IonLabel,
    IonIcon,
    IonNote,
    IonSpinner,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/tabs/home"></ion-back-button></ion-buttons>
        <ion-title>Notifications</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="service.markAllRead()" [disabled]="service.unread() === 0">Mark all read</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div class="page">
        @if (loading()) {
          <div class="center"><ion-spinner></ion-spinner></div>
        } @else {
          <ion-list>
            @for (n of service.items(); track n.id) {
              <ion-item-sliding>
                <ion-item [class.unread]="!n.isRead" (click)="service.markRead(n)" button [detail]="false">
                  <ion-icon slot="start" [name]="icon(n).icon" [color]="icon(n).color"></ion-icon>
                  <ion-label class="ion-text-wrap">
                    <h2>{{ n.title }}</h2>
                    <p>{{ n.message }}</p>
                    <ion-note>{{ n.createdAt | date: 'medium' }}</ion-note>
                  </ion-label>
                  @if (!n.isRead) {
                    <span class="dot" slot="end" aria-label="Unread"></span>
                  }
                </ion-item>
                <ion-item-options side="end">
                  <ion-item-option color="danger" (click)="remove(n)">
                    <ion-icon slot="icon-only" name="trash-outline"></ion-icon>
                  </ion-item-option>
                </ion-item-options>
              </ion-item-sliding>
            } @empty {
              <div class="center">
                <p>🔔</p>
                <p>You're all caught up!</p>
              </div>
            }
          </ion-list>
          @if (service.items().length > 0) {
            <p class="hint">Swipe left on a notification to delete it.</p>
          }
        }
      </div>
    </ion-content>
  `,
  styles: `
    .page { max-width: 720px; margin: 0 auto; }
    .unread { --background: rgba(var(--ion-color-primary-rgb), 0.07); }
    .unread h2 { font-weight: 700; }
    ion-note { font-size: 0.75rem; }
    .dot { width: 10px; height: 10px; border-radius: 50%; background: var(--ion-color-primary); }
    .center { text-align: center; padding: 48px 16px; color: var(--ion-color-medium); }
    .center p:first-child { font-size: 2.5rem; margin: 0; }
    .hint { text-align: center; font-size: 0.8rem; color: var(--ion-color-medium); }
  `,
})
export class NotificationsPage {
  readonly service = inject(NotificationsService);
  private readonly toaster = inject(Toaster);
  readonly loading = signal(true);

  constructor() {
    addIcons({ handLeftOutline, flame, ribbon, libraryOutline, informationCircleOutline, trashOutline });
  }

  ionViewWillEnter() {
    this.service
      .load()
      .catch((err) => this.toaster.error(err))
      .finally(() => this.loading.set(false));
  }

  icon(n: AppNotification) {
    return ICONS[n.type] ?? ICONS.info;
  }

  remove(n: AppNotification) {
    this.service.remove(n).catch((err) => this.toaster.error(err));
  }
}
