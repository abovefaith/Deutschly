import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CompletionResult,
  Course,
  CourseDetail,
  EnrolledCourse,
  Faq,
  Flashcard,
  LeaderboardEntry,
  Lesson,
  QuizResult,
  Review,
  Stats,
} from '../models/api.models';

/** Courses, lessons, quizzes, practice and community endpoints. */
@Injectable({ providedIn: 'root' })
export class LearningService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  private get<T>(path: string, params: Record<string, string | number | undefined> = {}): Promise<T> {
    let httpParams = new HttpParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== '') httpParams = httpParams.set(key, value);
    }
    return firstValueFrom(this.http.get<T>(`${this.api}${path}`, { params: httpParams }));
  }

  private post<T>(path: string, body: unknown = {}): Promise<T> {
    return firstValueFrom(this.http.post<T>(`${this.api}${path}`, body));
  }

  courses(filters: { q?: string; level?: string; category?: string } = {}): Promise<Course[]> {
    return this.get<{ courses: Course[] }>('/courses', filters).then((r) => r.courses);
  }

  course(idOrSlug: string | number): Promise<CourseDetail> {
    return this.get<{ course: CourseDetail }>(`/courses/${idOrSlug}`).then((r) => r.course);
  }

  enrollments(): Promise<EnrolledCourse[]> {
    return this.get<{ courses: EnrolledCourse[] }>('/enrollments').then((r) => r.courses);
  }

  enroll(courseId: number): Promise<unknown> {
    return this.post(`/courses/${courseId}/enroll`);
  }

  unenroll(courseId: number): Promise<unknown> {
    return firstValueFrom(this.http.delete(`${this.api}/courses/${courseId}/enroll`));
  }

  reviews(courseId: number): Promise<Review[]> {
    return this.get<{ reviews: Review[] }>(`/courses/${courseId}/reviews`).then((r) => r.reviews);
  }

  review(courseId: number, rating: number, comment: string): Promise<unknown> {
    return this.post(`/courses/${courseId}/reviews`, { rating, comment });
  }

  lesson(id: number): Promise<Lesson> {
    return this.get<{ lesson: Lesson }>(`/lessons/${id}`).then((r) => r.lesson);
  }

  completeLesson(id: number): Promise<CompletionResult> {
    return this.post<CompletionResult>(`/lessons/${id}/complete`);
  }

  submitQuiz(id: number, answers: number[]): Promise<QuizResult> {
    return this.post<QuizResult>(`/lessons/${id}/quiz`, { answers });
  }

  flashcards(courseId?: number, limit = 20): Promise<Flashcard[]> {
    return this.get<{ cards: Flashcard[] }>('/practice/flashcards', { courseId, limit }).then((r) => r.cards);
  }

  wordOfTheDay(): Promise<Flashcard | null> {
    return this.get<{ word: Flashcard | null }>('/practice/word-of-the-day').then((r) => r.word);
  }

  stats(): Promise<Stats> {
    return this.get<Stats>('/users/me/stats');
  }

  leaderboard(): Promise<{ leaders: LeaderboardEntry[]; me: LeaderboardEntry | null }> {
    return this.get('/leaderboard');
  }

  faqs(): Promise<Faq[]> {
    return this.get<{ faqs: Faq[] }>('/faq').then((r) => r.faqs);
  }
}
