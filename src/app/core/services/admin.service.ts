import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminStats, AdminUser, Course, CourseInput, LessonInput } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/admin`;

  stats(): Promise<AdminStats> {
    return firstValueFrom(this.http.get<AdminStats>(`${this.api}/stats`));
  }

  courses(): Promise<Course[]> {
    return firstValueFrom(this.http.get<{ courses: Course[] }>(`${this.api}/courses`)).then((r) => r.courses);
  }

  users(): Promise<AdminUser[]> {
    return firstValueFrom(this.http.get<{ users: AdminUser[] }>(`${this.api}/users`)).then((r) => r.users);
  }

  createCourse(input: CourseInput): Promise<{ id: number }> {
    return firstValueFrom(this.http.post<{ id: number }>(`${this.api}/courses`, input));
  }

  updateCourse(id: number, changes: Partial<CourseInput>): Promise<unknown> {
    return firstValueFrom(this.http.patch(`${this.api}/courses/${id}`, changes));
  }

  deleteCourse(id: number): Promise<unknown> {
    return firstValueFrom(this.http.delete(`${this.api}/courses/${id}`));
  }

  addLesson(courseId: number, input: LessonInput): Promise<{ id: number }> {
    return firstValueFrom(this.http.post<{ id: number }>(`${this.api}/courses/${courseId}/lessons`, input));
  }

  deleteLesson(id: number): Promise<unknown> {
    return firstValueFrom(this.http.delete(`${this.api}/lessons/${id}`));
  }
}
