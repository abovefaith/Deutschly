import { Injectable, computed, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { User } from '../models/api.models';

const TOKEN_KEY = 'deutschly.token';

/**
 * Holds the signed-in user and their token. It has no HTTP dependencies so the
 * auth interceptor can use it without creating a circular injection.
 */
@Injectable({ providedIn: 'root' })
export class SessionStore {
  private readonly _token = signal<string | null>(null);
  readonly user = signal<User | null>(null);
  readonly token = this._token.asReadonly();
  readonly isLoggedIn = computed(() => this.user() !== null);
  readonly isAdmin = computed(() => this.user()?.role === 'admin');

  async loadToken(): Promise<string | null> {
    const { value } = await Preferences.get({ key: TOKEN_KEY });
    this._token.set(value);
    return value;
  }

  async start(token: string, user: User): Promise<void> {
    this._token.set(token);
    this.user.set(user);
    await Preferences.set({ key: TOKEN_KEY, value: token });
  }

  async clear(): Promise<void> {
    this._token.set(null);
    this.user.set(null);
    await Preferences.remove({ key: TOKEN_KEY });
  }
}
