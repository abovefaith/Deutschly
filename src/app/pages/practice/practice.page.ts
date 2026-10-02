import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonProgressBar,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { checkmark, close, refresh, shuffle, volumeHighOutline } from 'ionicons/icons';
import { EnrolledCourse, Flashcard } from '../../core/models/api.models';
import { LearningService } from '../../core/services/learning.service';
import { Toaster, speakGerman } from '../../core/utils/ui';

@Component({
  selector: 'app-practice',
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonIcon,
    IonSelect,
    IonSelectOption,
    IonProgressBar,
    IonSpinner,
  ],
  templateUrl: './practice.page.html',
  styleUrls: ['./practice.page.scss'],
})
export class PracticePage {
  private readonly learning = inject(LearningService);
  private readonly toaster = inject(Toaster);

  readonly courses = signal<EnrolledCourse[]>([]);
  readonly courseId = signal<number | null>(null);
  readonly deck = signal<Flashcard[]>([]);
  readonly index = signal(0);
  readonly flipped = signal(false);
  readonly known = signal(0);
  readonly again = signal<Flashcard[]>([]);
  readonly loading = signal(true);
  /** Show English first instead of German. */
  readonly reverse = signal(false);

  readonly card = computed(() => this.deck()[this.index()] ?? null);
  readonly finished = computed(() => this.deck().length > 0 && this.index() >= this.deck().length);
  readonly progress = computed(() => (this.deck().length ? this.index() / this.deck().length : 0));

  constructor() {
    addIcons({ volumeHighOutline, checkmark, close, refresh, shuffle });
  }

  ionViewWillEnter() {
    void this.init();
  }

  private async init() {
    try {
      this.courses.set(await this.learning.enrollments());
      if (this.deck().length === 0 || this.finished()) await this.newDeck();
    } catch (err) {
      await this.toaster.error(err);
    } finally {
      this.loading.set(false);
    }
  }

  async newDeck(cards?: Flashcard[]) {
    this.loading.set(true);
    try {
      this.deck.set(cards ?? (await this.learning.flashcards(this.courseId() ?? undefined, 15)));
      this.index.set(0);
      this.known.set(0);
      this.again.set([]);
      this.flipped.set(false);
    } catch (err) {
      await this.toaster.error(err);
    } finally {
      this.loading.set(false);
    }
  }

  selectCourse(id: number | null) {
    this.courseId.set(id);
    void this.newDeck();
  }

  flip() {
    this.flipped.update((f) => !f);
  }

  answer(knewIt: boolean) {
    const card = this.card();
    if (!card) return;
    if (knewIt) this.known.update((k) => k + 1);
    else this.again.update((list) => [...list, card]);
    this.flipped.set(false);
    this.index.update((i) => i + 1);
  }

  speak(text: string, event?: Event) {
    event?.stopPropagation();
    if (!speakGerman(text)) void this.toaster.show('Speech is not supported in this browser');
  }
}
