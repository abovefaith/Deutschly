import { Component, computed, inject, signal } from '@angular/core';
import {
  IonChip,
  IonContent,
  IonHeader,
  IonLabel,
  IonRefresher,
  IonRefresherContent,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
  RefresherCustomEvent,
} from '@ionic/angular/standalone';
import { Course } from '../../core/models/api.models';
import { LearningService } from '../../core/services/learning.service';
import { Toaster } from '../../core/utils/ui';
import { CourseCardComponent } from '../../shared/course-card.component';

@Component({
  selector: 'app-courses',
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonChip,
    IonSkeletonText,
    IonRefresher,
    IonRefresherContent,
    CourseCardComponent,
  ],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>Courses</ion-title>
      </ion-toolbar>
      <ion-toolbar>
        <ion-searchbar
          placeholder="Search courses"
          [debounce]="300"
          [value]="query()"
          (ionInput)="query.set($any($event).detail.value ?? '')"
        ></ion-searchbar>
      </ion-toolbar>
      <ion-toolbar>
        <ion-segment [value]="level()" (ionChange)="level.set($any($event).detail.value)" [scrollable]="true">
          @for (l of levels; track l) {
            <ion-segment-button [value]="l"><ion-label>{{ l === 'all' ? 'All levels' : l }}</ion-label></ion-segment-button>
          }
        </ion-segment>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <ion-refresher slot="fixed" (ionRefresh)="refresh($any($event))">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <div class="page">
        <div class="chips">
          @for (c of categories(); track c) {
            <ion-chip [outline]="category() !== c" [color]="category() === c ? 'primary' : 'medium'" (click)="toggleCategory(c)">
              <ion-label>{{ c }}</ion-label>
            </ion-chip>
          }
        </div>

        @if (loading()) {
          <div class="grid">
            @for (i of [1, 2, 3, 4]; track i) {
              <ion-skeleton-text animated class="skeleton"></ion-skeleton-text>
            }
          </div>
        } @else if (filtered().length === 0) {
          <div class="empty">
            <p>🔍 No courses match your search.</p>
          </div>
        } @else {
          @if (myCourses().length > 0) {
            <h2>My courses</h2>
            <div class="grid">
              @for (c of myCourses(); track c.id) {
                <app-course-card [course]="c"></app-course-card>
              }
            </div>
          }
          @if (otherCourses().length > 0) {
            <h2>{{ myCourses().length > 0 ? 'Discover more' : 'All courses' }}</h2>
            <div class="grid">
              @for (c of otherCourses(); track c.id) {
                <app-course-card [course]="c"></app-course-card>
              }
            </div>
          }
        }
      </div>
    </ion-content>
  `,
  styles: `
    .page { max-width: 960px; margin: 0 auto; }
    .chips { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 8px; }
    h2 { font-size: 1.1rem; font-weight: 700; margin: 16px 0 10px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; }
    .skeleton { height: 280px; border-radius: 16px; }
    .empty { text-align: center; color: var(--ion-color-medium); margin-top: 48px; }
  `,
})
export class CoursesPage {
  private readonly learning = inject(LearningService);
  private readonly toaster = inject(Toaster);

  readonly levels = ['all', 'A1', 'A2', 'B1'];
  readonly courses = signal<Course[]>([]);
  readonly loading = signal(true);
  readonly query = signal('');
  readonly level = signal('all');
  readonly category = signal<string | null>(null);

  readonly categories = computed(() => [...new Set(this.courses().map((c) => c.category))].sort());

  /** Filtering happens client-side; the catalog is small and this keeps search instant. */
  readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.courses().filter(
      (c) =>
        (this.level() === 'all' || c.level === this.level()) &&
        (!this.category() || c.category === this.category()) &&
        (!q || `${c.title} ${c.description} ${c.category} ${c.instructor}`.toLowerCase().includes(q)),
    );
  });
  readonly myCourses = computed(() => this.filtered().filter((c) => c.enrolled));
  readonly otherCourses = computed(() => this.filtered().filter((c) => !c.enrolled));

  ionViewWillEnter() {
    void this.load();
  }

  async refresh(event: RefresherCustomEvent) {
    await this.load();
    await event.target.complete();
  }

  toggleCategory(c: string) {
    this.category.update((current) => (current === c ? null : c));
  }

  private async load() {
    try {
      this.courses.set(await this.learning.courses());
    } catch (err) {
      await this.toaster.error(err);
    } finally {
      this.loading.set(false);
    }
  }
}
