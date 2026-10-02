import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AppNotification } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/notifications`;

  readonly items = signal<AppNotification[]>([]);
  readonly unread = signal(0);

  async load(): Promise<AppNotification[]> {
    const res = await firstValueFrom(this.http.get<{ notifications: AppNotification[]; unread: number }>(this.api));
    this.items.set(res.notifications);
    this.unread.set(res.unread);
    return res.notifications;
  }

  async markRead(n: AppNotification): Promise<void> {
    if (n.isRead) return;
    this.items.update((list) => list.map((x) => (x.id === n.id ? { ...x, isRead: true } : x)));
    this.unread.update((u) => Math.max(0, u - 1));
    await firstValueFrom(this.http.patch(`${this.api}/${n.id}/read`, {}));
  }

  async markAllRead(): Promise<void> {
    this.items.update((list) => list.map((x) => ({ ...x, isRead: true })));
    this.unread.set(0);
    await firstValueFrom(this.http.post(`${this.api}/read-all`, {}));
  }

  async remove(n: AppNotification): Promise<void> {
    this.items.update((list) => list.filter((x) => x.id !== n.id));
    if (!n.isRead) this.unread.update((u) => Math.max(0, u - 1));
    await firstValueFrom(this.http.delete(`${this.api}/${n.id}`));
  }
}
