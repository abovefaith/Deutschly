import { Component, inject, signal } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { LeaderboardEntry } from '../../core/models/api.models';
import { LearningService } from '../../core/services/learning.service';
import { Toaster, initials } from '../../core/utils/ui';

@Component({
  selector: 'app-leaderboard',
  imports: [IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonList, IonItem, IonLabel, IonNote, IonSpinner],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/tabs/home"></ion-back-button></ion-buttons>
        <ion-title>Leaderboard</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div class="page">
        @if (leaders().length === 0) {
          <div class="center"><ion-spinner></ion-spinner></div>
        } @else {
          <div class="podium">
            @for (p of podium(); track p.id) {
              <div class="place place-{{ p.rank }}" [class.me]="p.isMe">
                <div class="avatar">{{ initials(p.name) }}</div>
                <strong>{{ p.name.split(' ')[0] }}</strong>
                <span>{{ p.xp }} XP</span>
                <div class="block">{{ medal(p.rank) }}</div>
              </div>
            }
          </div>

          <ion-list lines="full">
            @for (l of leaders(); track l.id) {
              <ion-item [class.me]="l.isMe">
                <span slot="start" class="rank">{{ l.rank }}</span>
                <ion-label>
                  <h3>{{ l.name }} @if (l.isMe) { <small>(you)</small> }</h3>
                  <p>Level {{ l.level }} · 🔥 {{ l.streak }} {{ l.streak === 1 ? 'day' : 'days' }}</p>
                </ion-label>
                <ion-note slot="end">{{ l.xp }} XP</ion-note>
              </ion-item>
            }
          </ion-list>

          @if (me(); as m) {
            @if (!isInTop(m)) {
              <p class="you">You're #{{ m.rank }} with {{ m.xp }} XP. Keep going!</p>
            }
          }
        }
      </div>
    </ion-content>
  `,
  styles: `
    .page { max-width: 640px; margin: 0 auto; }
    .center { display: grid; place-items: center; height: 200px; }
    .podium { display: grid; grid-template-columns: repeat(3, 1fr); align-items: end; gap: 8px; margin: 8px 0 20px; text-align: center; }
    .place { display: flex; flex-direction: column; align-items: center; gap: 2px; }
    .place strong { font-size: 0.9rem; }
    .place span { font-size: 0.75rem; color: var(--ion-color-medium); }
    .place-1 { order: 2; } .place-2 { order: 1; } .place-3 { order: 3; }
    .avatar { width: 52px; height: 52px; border-radius: 50%; display: grid; place-items: center; font-weight: 800;
      background: rgba(var(--ion-color-primary-rgb), 0.2); }
    .place-1 .avatar { width: 64px; height: 64px; background: var(--ion-color-primary); color: #1c1a16; }
    .block { width: 100%; border-radius: 12px 12px 0 0; margin-top: 6px; font-size: 1.6rem; display: grid; place-items: center;
      background: rgba(var(--ion-color-medium-rgb), 0.12); }
    .place-1 .block { height: 90px; } .place-2 .block { height: 64px; } .place-3 .block { height: 48px; }
    .rank { width: 28px; font-weight: 800; color: var(--ion-color-medium); text-align: center; }
    .me { --background: rgba(var(--ion-color-primary-rgb), 0.1); }
    small { color: var(--ion-color-secondary); font-weight: 600; }
    .you { text-align: center; color: var(--ion-color-medium); margin-top: 16px; }
  `,
})
export class LeaderboardPage {
  private readonly learning = inject(LearningService);
  private readonly toaster = inject(Toaster);
  readonly leaders = signal<LeaderboardEntry[]>([]);
  readonly me = signal<LeaderboardEntry | null>(null);
  readonly initials = initials;

  ionViewWillEnter() {
    this.learning
      .leaderboard()
      .then(({ leaders, me }) => {
        this.leaders.set(leaders);
        this.me.set(me);
      })
      .catch((err) => this.toaster.error(err));
  }

  podium() {
    return this.leaders().slice(0, 3);
  }

  medal(rank: number) {
    return ['🥇', '🥈', '🥉'][rank - 1] ?? '';
  }

  isInTop(entry: LeaderboardEntry) {
    return this.leaders().some((l) => l.id === entry.id);
  }
}
