import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, Level, User } from '../models/api.models';
import { SessionStore } from './session.store';

export const DEMO_ACCOUNTS = {
  student: { email: 'demo@deutschly.app', password: 'Demo1234' },
  admin: { email: 'admin@deutschly.app', password: 'Admin1234' },
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly session = inject(SessionStore);
  private readonly api = `${environment.apiUrl}/auth`;

  /** Restores a saved session on startup. Runs as an app initializer. */
  async restore(): Promise<void> {
    if (!(await this.session.loadToken())) return;
    try {
      await this.refreshUser();
    } catch {
      await this.session.clear();
    }
  }

  async login(email: string, password: string): Promise<User> {
    const res = await firstValueFrom(this.http.post<AuthResponse>(`${this.api}/login`, { email, password }));
    await this.session.start(res.token, res.user);
    return res.user;
  }

  async register(data: { name: string; email: string; password: string; level: Level }): Promise<User> {
    const res = await firstValueFrom(this.http.post<AuthResponse>(`${this.api}/register`, data));
    await this.session.start(res.token, res.user);
    return res.user;
  }

  async refreshUser(): Promise<User> {
    const { user } = await firstValueFrom(this.http.get<{ user: User }>(`${this.api}/me`));
    this.session.user.set(user);
    return user;
  }

  async updateProfile(changes: Partial<Pick<User, 'name' | 'level' | 'dailyGoal'>>): Promise<User> {
    const { user } = await firstValueFrom(this.http.patch<{ user: User }>(`${environment.apiUrl}/users/me`, changes));
    this.session.user.set(user);
    return user;
  }

  changePassword(currentPassword: string, newPassword: string): Promise<void> {
    return firstValueFrom(
      this.http.post<void>(`${environment.apiUrl}/users/me/password`, { currentPassword, newPassword }),
    );
  }

  logout(): Promise<void> {
    return this.session.clear();
  }
}
