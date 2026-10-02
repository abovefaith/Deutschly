import { Component, inject, signal } from '@angular/core';
import {
  IonAccordion,
  IonAccordionGroup,
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { Faq } from '../../core/models/api.models';
import { LearningService } from '../../core/services/learning.service';
import { Toaster } from '../../core/utils/ui';

@Component({
  selector: 'app-faq',
  imports: [IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonAccordionGroup, IonAccordion, IonItem, IonLabel],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/tabs/profile"></ion-back-button></ion-buttons>
        <ion-title>Help & FAQ</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div class="page">
        <ion-accordion-group>
          @for (f of faqs(); track f.id) {
            <ion-accordion [value]="'faq-' + f.id">
              <ion-item slot="header"><ion-label class="ion-text-wrap">{{ f.question }}</ion-label></ion-item>
              <div slot="content" class="answer">{{ f.answer }}</div>
            </ion-accordion>
          }
        </ion-accordion-group>
        <p class="contact">Still stuck? Write to <a href="mailto:hallo@deutschly.app">hallo&#64;deutschly.app</a></p>
      </div>
    </ion-content>
  `,
  styles: `
    .page { max-width: 720px; margin: 0 auto; }
    ion-accordion-group { border-radius: 14px; overflow: hidden; }
    .answer { padding: 12px 16px 16px; line-height: 1.55; color: var(--ion-color-medium); }
    .contact { text-align: center; color: var(--ion-color-medium); margin-top: 24px; }
    .contact a { color: var(--ion-color-secondary); }
  `,
})
export class FaqPage {
  private readonly learning = inject(LearningService);
  private readonly toaster = inject(Toaster);
  readonly faqs = signal<Faq[]>([]);

  ionViewWillEnter() {
    this.learning
      .faqs()
      .then((faqs) => this.faqs.set(faqs))
      .catch((err) => this.toaster.error(err));
  }
}
