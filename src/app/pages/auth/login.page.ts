import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonChip,
  IonContent,
  IonHeader,
  IonInput,
  IonInputPasswordToggle,
  IonLabel,
  IonSpinner,
  IonText,
  IonToolbar,
} from '@ionic/angular/standalone';
import { AuthService, DEMO_ACCOUNTS } from '../../core/services/auth.service';
import { errorMessage } from '../../core/utils/ui';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonContent,
    IonInput,
    IonInputPasswordToggle,
    IonButton,
    IonSpinner,
    IonText,
    IonChip,
    IonLabel,
  ],
  styleUrls: ['./auth.scss'],
  template: `
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/welcome"></ion-back-button></ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div class="auth">
        <h1>Willkommen zurück! 👋</h1>
        <p class="sub">Sign in to continue learning.</p>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <ion-input
            formControlName="email"
            type="email"
            label="Email"
            labelPlacement="floating"
            fill="outline"
            autocomplete="email"
            inputmode="email"
            errorText="Enter a valid email"
          ></ion-input>
          <ion-input
            formControlName="password"
            type="password"
            label="Password"
            labelPlacement="floating"
            fill="outline"
            autocomplete="current-password"
            errorText="Password is required"
          >
            <ion-input-password-toggle slot="end"></ion-input-password-toggle>
          </ion-input>

          @if (error()) {
            <ion-text color="danger"><p class="error" role="alert">{{ error() }}</p></ion-text>
          }

          <ion-button type="submit" expand="block" [disabled]="loading()">
            @if (loading()) { <ion-spinner name="dots"></ion-spinner> } @else { Sign in }
          </ion-button>
        </form>

        <div class="demo">
          <p>Just looking around? Use a demo account:</p>
          <ion-chip (click)="fillDemo('student')"><ion-label>🎓 Student</ion-label></ion-chip>
          <ion-chip (click)="fillDemo('admin')"><ion-label>🛠️ Admin</ion-label></ion-chip>
        </div>

        <p class="switch">New to Deutschly? <a routerLink="/register" replaceUrl="true">Create an account</a></p>
      </div>
    </ion-content>
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  fillDemo(kind: keyof typeof DEMO_ACCOUNTS) {
    this.form.setValue(DEMO_ACCOUNTS[kind]);
    void this.submit();
  }

  async submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.loading()) return;
    this.loading.set(true);
    this.error.set(null);
    try {
      const { email, password } = this.form.getRawValue();
      await this.auth.login(email, password);
      await this.router.navigateByUrl('/tabs/home', { replaceUrl: true });
    } catch (err) {
      this.error.set(errorMessage(err));
    } finally {
      this.loading.set(false);
    }
  }
}
