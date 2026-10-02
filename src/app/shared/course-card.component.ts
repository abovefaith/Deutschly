import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonBadge, IonCard, IonCardContent, IonIcon, IonProgressBar } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { bookOutline, peopleOutline, star, timeOutline } from 'ionicons/icons';
import { Course } from '../core/models/api.models';

@Component({
  selector: 'app-course-card',
  imports: [RouterLink, IonCard, IonCardContent, IonBadge, IonIcon, IonProgressBar],
  template: `
    @let c = course();
    <ion-card class="course-card" [routerLink]="['/courses', c.slug]" button>
      <div class="inner">
      <div class="cover">
        <img [src]="c.image" [alt]="c.title" loading="lazy" />
        <ion-badge class="level">{{ c.level }}</ion-badge>
        @if (!c.isPublished) {
          <ion-badge color="medium" class="draft">Draft</ion-badge>
        }
      </div>
      <ion-card-content>
        <p class="category">{{ c.category }}</p>
        <h3>{{ c.title }}</h3>
        @if (!compact()) {
          <p class="description">{{ c.description }}</p>
        }
        <div class="meta">
          <span><ion-icon name="book-outline"></ion-icon>{{ c.lessonCount }} lessons</span>
          <span><ion-icon name="time-outline"></ion-icon>{{ c.durationMinutes }} min</span>
          @if (c.rating) {
            <span><ion-icon name="star" class="star"></ion-icon>{{ c.rating }}</span>
          } @else {
            <span><ion-icon name="people-outline"></ion-icon>{{ c.studentCount }}</span>
          }
        </div>
        @if (c.progress; as p) {
          <div class="progress">
            <ion-progress-bar [value]="p.percent / 100"></ion-progress-bar>
            <small>{{ p.completedLessons }}/{{ p.totalLessons }} lessons · {{ p.percent }}%</small>
          </div>
        }
      </ion-card-content>
      </div>
    </ion-card>
  `,
  styles: `
    :host { display: block; height: 100%; }
    .course-card { margin: 0; height: 100%; border-radius: 16px; }
    .inner { display: flex; flex-direction: column; height: 100%; }
    .cover { position: relative; }
    .cover img { width: 100%; height: 130px; object-fit: cover; display: block; }
    .level { position: absolute; top: 10px; left: 10px; }
    .draft { position: absolute; top: 10px; right: 10px; }
    ion-card-content { padding: 12px 14px 14px; flex: 1; display: flex; flex-direction: column; }
    .category { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--ion-color-secondary); margin: 0; }
    h3 { font-size: 1.05rem; font-weight: 700; margin: 2px 0 6px; color: var(--ion-text-color); }
    .description { font-size: 0.85rem; line-height: 1.4; color: var(--ion-color-medium); margin: 0 0 8px; }
    .meta { display: flex; gap: 12px; font-size: 0.78rem; color: var(--ion-color-medium); margin-top: auto; }
    .meta span { display: inline-flex; align-items: center; gap: 4px; }
    .star { color: var(--ion-color-warning); }
    .progress { margin-top: 10px; }
    .progress small { font-size: 0.75rem; color: var(--ion-color-medium); }
    ion-progress-bar { height: 6px; border-radius: 4px; margin-bottom: 4px; }
  `,
})
export class CourseCardComponent {
  readonly course = input.required<Course>();
  readonly compact = input(false);

  constructor() {
    addIcons({ bookOutline, timeOutline, star, peopleOutline });
  }
}
