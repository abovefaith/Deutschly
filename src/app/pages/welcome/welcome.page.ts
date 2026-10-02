import { CUSTOM_ELEMENTS_SCHEMA, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonIcon, IonSpinner } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { flameOutline, libraryOutline, schoolOutline } from 'ionicons/icons';
import { AuthService, DEMO_ACCOUNTS } from '../../core/services/auth.service';
import { Toaster } from '../../core/utils/ui';

@Component({
  selector: 'app-welcome',
  imports: [RouterLink, IonContent, IonButton, IonIcon, IonSpinner],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <ion-content [fullscreen]="true" class="welcome">
      <div class="wrap">
        <header>
          <div class="flag" aria-hidden="true"><span></span><span></span><span></span></div>
          <h1>Deutschly</h1>
          <p class="tagline">Learn German, one bite-sized lesson at a time.</p>
        </header>

        <swiper-container pagination="true" autoplay-delay="4000" class="slides">
          @for (s of slides; track s.title) {
            <swiper-slide>
              <div class="slide">
                <div class="icon"><ion-icon [name]="s.icon"></ion-icon></div>
                <h2>{{ s.title }}</h2>
                <p>{{ s.text }}</p>
              </div>
            </swiper-slide>
          }
        </swiper-container>

        <div class="actions">
          <ion-button expand="block" routerLink="/register">Get started – it's free</ion-button>
          <ion-button expand="block" fill="outline" routerLink="/login">I already have an account</ion-button>
          <ion-button expand="block" fill="clear" (click)="tryDemo()" [disabled]="loading()">
            @if (loading()) {
              <ion-spinner name="dots"></ion-spinner>
            } @else {
              Explore with a demo account →
            }
          </ion-button>
        </div>
      </div>
    </ion-content>
  `,
  styles: `
    .welcome { --background: radial-gradient(circle at top, rgba(var(--ion-color-primary-rgb), 0.18), transparent 60%), var(--ion-background-color, #fff); }
    .wrap { max-width: 480px; margin: 0 auto; min-height: 100%; display: flex; flex-direction: column; padding: calc(env(safe-area-inset-top) + 40px) 24px 32px; }
    header { text-align: center; }
    .flag { display: inline-flex; flex-direction: column; width: 56px; height: 36px; border-radius: 8px; overflow: hidden; box-shadow: 0 6px 18px rgba(0,0,0,.15); }
    .flag span { flex: 1; }
    .flag span:nth-child(1) { background: #1c1a16; }
    .flag span:nth-child(2) { background: #d72638; }
    .flag span:nth-child(3) { background: #ffb300; }
    h1 { font-size: 2.4rem; font-weight: 800; margin: 16px 0 4px; letter-spacing: -0.02em; }
    .tagline { color: var(--ion-color-medium); margin: 0; }
    .slides { flex: 1; width: 100%; margin: 32px 0 16px; --swiper-pagination-color: var(--ion-color-primary); }
    .slide { text-align: center; padding: 8px 12px 40px; }
    .icon { width: 96px; height: 96px; margin: 0 auto 20px; border-radius: 28px; display: grid; place-items: center;
      background: rgba(var(--ion-color-primary-rgb), 0.15); color: var(--ion-color-primary); font-size: 48px; }
    .slide h2 { font-weight: 700; margin: 0 0 8px; }
    .slide p { color: var(--ion-color-medium); margin: 0; line-height: 1.5; }
    .actions ion-button { margin-bottom: 8px; }
  `,
})
export class WelcomePage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toaster = inject(Toaster);
  readonly loading = signal(false);

  readonly slides = [
    {
      icon: 'library-outline',
      title: 'Courses from A1 to B1',
      text: 'Structured lessons on grammar, conversation, business German and culture.',
    },
    {
      icon: 'school-outline',
      title: 'Learn by doing',
      text: 'Every lesson ends with a quiz. Review new words with flashcards and native pronunciation.',
    },
    {
      icon: 'flame-outline',
      title: 'Build a daily habit',
      text: 'Earn XP, keep your streak alive and climb the leaderboard.',
    },
  ];

  constructor() {
    addIcons({ libraryOutline, schoolOutline, flameOutline });
  }

  async tryDemo() {
    this.loading.set(true);
    try {
      await this.auth.login(DEMO_ACCOUNTS.student.email, DEMO_ACCOUNTS.student.password);
      await this.router.navigateByUrl('/tabs/home', { replaceUrl: true });
    } catch (err) {
      await this.toaster.error(err);
    } finally {
      this.loading.set(false);
    }
  }
}
