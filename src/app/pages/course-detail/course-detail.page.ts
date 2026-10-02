import { Component, computed, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  ActionSheetController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonProgressBar,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  checkmarkCircle,
  ellipseOutline,
  ellipsisHorizontal,
  helpCircleOutline,
  peopleOutline,
  personOutline,
  star,
  starOutline,
  timeOutline,
} from 'ionicons/icons';
import { CourseDetail, LessonSummary, Review } from '../../core/models/api.models';
import { LearningService } from '../../core/services/learning.service';
import { SessionStore } from '../../core/services/session.store';
import { Toaster } from '../../core/utils/ui';

@Component({
  selector: 'app-course-detail',
  imports: [
    DatePipe,
    FormsModule,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonButton,
    IonIcon,
    IonChip,
    IonLabel,
    IonList,
    IonItem,
    IonNote,
    IonProgressBar,
    IonSpinner,
    IonTextarea,
  ],
  templateUrl: './course-detail.page.html',
  styleUrls: ['./course-detail.page.scss'],
})
export class CourseDetailPage {
  private readonly learning = inject(LearningService);
  private readonly toaster = inject(Toaster);
  private readonly router = inject(Router);
  private readonly actionSheets = inject(ActionSheetController);
  private readonly session = inject(SessionStore);

  /** Bound from the `:slug` route parameter. */
  readonly slug = input.required<string>();

  readonly course = signal<CourseDetail | null>(null);
  readonly reviews = signal<Review[]>([]);
  readonly busy = signal(false);
  readonly myRating = signal(0);
  readonly myComment = signal('');

  readonly nextLesson = computed<LessonSummary | undefined>(() => {
    const lessons = this.course()?.lessons ?? [];
    return lessons.find((l) => !l.completed) ?? lessons[0];
  });
  readonly isComplete = computed(() => this.course()?.progress?.percent === 100);
  readonly myReview = computed(() => this.reviews().find((r) => r.userId === this.session.user()?.id));

  constructor() {
    addIcons({
      checkmarkCircle,
      ellipseOutline,
      timeOutline,
      peopleOutline,
      personOutline,
      star,
      starOutline,
      helpCircleOutline,
      ellipsisHorizontal,
    });
  }

  ionViewWillEnter() {
    void this.load();
  }

  async load() {
    try {
      const course = await this.learning.course(this.slug());
      this.course.set(course);
      this.reviews.set(await this.learning.reviews(course.id));
      const mine = this.myReview();
      if (mine) {
        this.myRating.set(mine.rating);
        this.myComment.set(mine.comment);
      }
    } catch (err) {
      await this.toaster.error(err);
      await this.router.navigateByUrl('/tabs/courses');
    }
  }

  async enroll() {
    const course = this.course();
    if (!course) return;
    this.busy.set(true);
    try {
      await this.learning.enroll(course.id);
      await this.toaster.show(`You're enrolled in ${course.title}. Viel Erfolg!`, 'success');
      await this.load();
    } catch (err) {
      await this.toaster.error(err);
    } finally {
      this.busy.set(false);
    }
  }

  start() {
    const lesson = this.nextLesson();
    if (lesson) void this.router.navigate(['/lessons', lesson.id]);
  }

  async openMenu() {
    const course = this.course();
    if (!course?.enrolled) return;
    const sheet = await this.actionSheets.create({
      header: course.title,
      buttons: [
        { text: 'Leave course', role: 'destructive', data: 'leave' },
        { text: 'Cancel', role: 'cancel' },
      ],
    });
    await sheet.present();
    const { data } = await sheet.onDidDismiss();
    if (data !== 'leave') return;
    try {
      await this.learning.unenroll(course.id);
      await this.toaster.show('You left the course. Your progress is kept if you rejoin.');
      await this.load();
    } catch (err) {
      await this.toaster.error(err);
    }
  }

  async submitReview() {
    const course = this.course();
    if (!course || this.myRating() === 0) return;
    try {
      await this.learning.review(course.id, this.myRating(), this.myComment());
      await this.toaster.show('Danke! Your review was saved.', 'success');
      await this.load();
    } catch (err) {
      await this.toaster.error(err);
    }
  }

  stars(rating: number): boolean[] {
    return [1, 2, 3, 4, 5].map((i) => i <= Math.round(rating));
  }
}
