import { Component, computed, inject, input, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import {
  AlertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonLabel,
  IonProgressBar,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  arrowBack,
  arrowForward,
  checkmarkCircle,
  closeCircle,
  refresh,
  timeOutline,
  trophy,
  volumeHighOutline,
} from 'ionicons/icons';
import { Lesson, QuizResult } from '../../core/models/api.models';
import { AuthService } from '../../core/services/auth.service';
import { LearningService } from '../../core/services/learning.service';
import { NotificationsService } from '../../core/services/notifications.service';
import { MarkdownPipe } from '../../core/utils/markdown';
import { Toaster, speakGerman } from '../../core/utils/ui';

type Section = 'learn' | 'words' | 'quiz';

const EMBED_HOSTS = ['www.youtube-nocookie.com', 'www.youtube.com', 'player.vimeo.com'];

@Component({
  selector: 'app-lesson',
  imports: [
    MarkdownPipe,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonButton,
    IonIcon,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonProgressBar,
    IonSpinner,
  ],
  templateUrl: './lesson.page.html',
  styleUrls: ['./lesson.page.scss'],
})
export class LessonPage {
  private readonly learning = inject(LearningService);
  private readonly auth = inject(AuthService);
  private readonly notifications = inject(NotificationsService);
  private readonly toaster = inject(Toaster);
  private readonly router = inject(Router);
  private readonly alerts = inject(AlertController);
  private readonly sanitizer = inject(DomSanitizer);

  /** Bound from the `:id` route parameter. */
  readonly id = input.required<string>();

  readonly lesson = signal<Lesson | null>(null);
  readonly section = signal<Section>('learn');
  readonly answers = signal<(number | null)[]>([]);
  readonly result = signal<QuizResult | null>(null);
  readonly submitting = signal(false);

  readonly answeredAll = computed(() => this.answers().length > 0 && this.answers().every((a) => a !== null));
  readonly videoUrl = computed<SafeResourceUrl | null>(() => {
    const url = this.lesson()?.videoUrl;
    if (!url) return null;
    try {
      // Only trusted video hosts may be embedded.
      return EMBED_HOSTS.includes(new URL(url).hostname) ? this.sanitizer.bypassSecurityTrustResourceUrl(url) : null;
    } catch {
      return null;
    }
  });

  constructor() {
    addIcons({ volumeHighOutline, checkmarkCircle, closeCircle, arrowForward, arrowBack, trophy, refresh, timeOutline });
  }

  ionViewWillEnter() {
    void this.load();
  }

  async load() {
    try {
      const lesson = await this.learning.lesson(Number(this.id()));
      this.lesson.set(lesson);
      this.resetQuiz();
    } catch (err) {
      await this.toaster.error(err);
      await this.router.navigateByUrl('/tabs/courses');
    }
  }

  speak(text: string) {
    if (!speakGerman(text)) void this.toaster.show('Speech is not supported in this browser');
  }

  select(questionIndex: number, optionIndex: number) {
    if (this.result()) return;
    this.answers.update((a) => a.map((v, i) => (i === questionIndex ? optionIndex : v)));
  }

  resetQuiz() {
    this.answers.set(this.lesson()?.questions.map(() => null) ?? []);
    this.result.set(null);
  }

  optionState(questionIndex: number, optionIndex: number): string {
    const result = this.result()?.results[questionIndex];
    if (!result) return this.answers()[questionIndex] === optionIndex ? 'selected' : '';
    if (optionIndex === result.correctIndex) return 'correct';
    if (optionIndex === result.selectedIndex) return 'wrong';
    return 'dimmed';
  }

  async submitQuiz() {
    const lesson = this.lesson();
    if (!lesson || !this.answeredAll()) return;
    this.submitting.set(true);
    try {
      const result = await this.learning.submitQuiz(lesson.id, this.answers() as number[]);
      this.result.set(result);
      if (result.passed) {
        this.lesson.update((l) => (l ? { ...l, completed: true, bestScore: Math.max(l.bestScore ?? 0, result.percent) } : l));
        await this.afterCompletion(result.xpEarned, result.courseCompleted);
      }
    } catch (err) {
      await this.toaster.error(err);
    } finally {
      this.submitting.set(false);
    }
  }

  async markComplete() {
    const lesson = this.lesson();
    if (!lesson) return;
    this.submitting.set(true);
    try {
      const result = await this.learning.completeLesson(lesson.id);
      this.lesson.update((l) => (l ? { ...l, completed: true } : l));
      await this.afterCompletion(result.xpEarned, result.courseCompleted);
    } catch (err) {
      await this.toaster.error(err);
    } finally {
      this.submitting.set(false);
    }
  }

  private async afterCompletion(xpEarned: number, courseCompleted: boolean) {
    // Keep the header XP and notification badge in sync without blocking the UI.
    void this.auth.refreshUser().catch(() => undefined);
    void this.notifications.load().catch(() => undefined);

    if (courseCompleted) {
      const alert = await this.alerts.create({
        header: 'Herzlichen Glückwunsch! 🎓',
        message: `You completed "${this.lesson()?.course.title}" and earned ${xpEarned} XP including the course bonus.`,
        buttons: [{ text: 'Back to course', handler: () => this.backToCourse() }],
      });
      await alert.present();
    } else if (xpEarned > 0) {
      await this.toaster.show(`Lesson complete! +${xpEarned} XP ⭐`, 'success');
    }
  }

  goTo(lessonId: number) {
    void this.router.navigate(['/lessons', lessonId], { replaceUrl: true }).then(() => {
      this.section.set('learn');
      return this.load();
    });
  }

  backToCourse() {
    const slug = this.lesson()?.course.slug;
    if (slug) void this.router.navigate(['/courses', slug]);
  }
}
