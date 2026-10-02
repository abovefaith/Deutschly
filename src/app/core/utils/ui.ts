import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ToastController } from '@ionic/angular/standalone';

/** Turns any thrown value into a message that is safe to show to the learner. */
export function errorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return "Can't reach the server. Is the API running?";
    const body = err.error as { error?: string; details?: Record<string, string> } | null;
    const firstDetail = body?.details && typeof body.details === 'object' ? Object.values(body.details)[0] : null;
    if (body?.error === 'Validation failed' && typeof firstDetail === 'string') return firstDetail;
    return body?.error ?? err.message;
  }
  return err instanceof Error ? err.message : 'Something went wrong';
}

/** Reads a German word or sentence aloud using the browser's speech engine. */
export function speakGerman(text: string): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text.replace(/\.\.\./g, ''));
  utterance.lang = 'de-DE';
  utterance.rate = 0.9;
  const voice = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith('de'));
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
  return true;
}

export function initials(name: string | undefined): string {
  return (name ?? '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

@Injectable({ providedIn: 'root' })
export class Toaster {
  private readonly toasts = inject(ToastController);

  async show(message: string, color: 'success' | 'danger' | 'medium' | 'primary' = 'medium', duration = 2500) {
    const toast = await this.toasts.create({ message, color, duration, position: 'top' });
    await toast.present();
  }

  error(err: unknown) {
    return this.show(errorMessage(err), 'danger', 3500);
  }
}
