import { CUSTOM_ELEMENTS_SCHEMA, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonIcon,
  IonProgressBar,
  IonRefresher,
  IonRefresherContent,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
  RefresherCustomEvent,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowForward, flame, notificationsOutline, ribbonOutline, star, trophyOutline, volumeHighOutline } from 'ionicons/icons';
import { Course, EnrolledCourse, Flashcard, Stats } from '../../core/models/api.models';
import { LearningService } from '../../core/services/learning.service';
import { NotificationsService } from '../../core/services/notifications.service';
import { SessionStore } from '../../core/services/session.store';
import { Toaster, speakGerman } from '../../core/utils/ui';
import { CourseCardComponent } from '../../shared/course-card.component';
import { WeeklyChartComponent } from '../../shared/weekly-chart.component';

@Component({
  selector: 'app-home',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonButton,
    IonIcon,
    IonBadge,
    IonCard,
    IonCardContent,
    IonProgressBar,
    IonRefresher,
    IonRefresherContent,
    IonSkeletonText,
    CourseCardComponent,
    WeeklyChartComponent,
  ],
})
export class HomePage {
  private readonly learning = inject(LearningService);
  private readonly toaster = inject(Toaster);
  readonly session = inject(SessionStore);
  readonly notifications = inject(NotificationsService);

  readonly loading = signal(true);
  readonly stats = signal<Stats | null>(null);
  readonly enrolled = signal<EnrolledCourse[]>([]);
  readonly recommended = signal<Course[]>([]);
  readonly word = signal<Flashcard | null>(null);

  readonly firstName = computed(() => this.session.user()?.name.split(' ')[0] ?? '');
  readonly greeting = computed(() => {
    const hour = new Date().getHours();
    if (hour < 11) return 'Guten Morgen';
    if (hour < 18) return 'Guten Tag';
    return 'Guten Abend';
  });
  readonly inProgress = computed(() => this.enrolled().filter((c) => (c.progress?.percent ?? 0) < 100));
  readonly todayXp = computed(() => this.stats()?.weeklyActivity.at(-1)?.xp ?? 0);
  /** Share of the daily XP goal reached today. */
  readonly goalProgress = computed(() => Math.min(1, this.todayXp() / (this.session.user()?.dailyGoal ?? 20)));

  constructor() {
    addIcons({ notificationsOutline, flame, star, ribbonOutline, arrowForward, volumeHighOutline, trophyOutline });
  }

  ionViewWillEnter() {
    void this.load();
  }

  async refresh(event: RefresherCustomEvent) {
    await this.load();
    await event.target.complete();
  }

  async load() {
    try {
      const [stats, enrolled, courses, word] = await Promise.all([
        this.learning.stats(),
        this.learning.enrollments(),
        this.learning.courses(),
        this.learning.wordOfTheDay(),
        this.notifications.load(),
      ]);
      const level = this.session.user()?.level;
      this.stats.set(stats);
      this.enrolled.set(enrolled);
      this.word.set(word);
      this.recommended.set(
        courses
          .filter((c) => !c.enrolled)
          .sort((a, b) => Number(b.level === level) - Number(a.level === level) || (b.rating ?? 0) - (a.rating ?? 0)),
      );
    } catch (err) {
      await this.toaster.error(err);
    } finally {
      this.loading.set(false);
    }
  }

  speak(text: string) {
    if (!speakGerman(text)) void this.toaster.show('Speech is not supported in this browser');
  }
}
