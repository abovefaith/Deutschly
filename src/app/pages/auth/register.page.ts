import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonInputPasswordToggle,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonText,
  IonToolbar,
} from '@ionic/angular/standalone';
import { Level } from '../../core/models/api.models';
import { AuthService } from '../../core/services/auth.service';
import { errorMessage } from '../../core/utils/ui';

@Component({
  selector: 'app-register',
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
    IonSelect,
    IonSelectOption,
    IonButton,
    IonSpinner,
    IonText,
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
        <h1>Create your account</h1>
        <p class="sub">It takes less than a minute. Los geht's!</p>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <ion-input
            formControlName="name"
            label="Your name"
            labelPlacement="floating"
            fill="outline"
            autocomplete="name"
            errorText="Please enter at least 2 characters"
          ></ion-input>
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
            autocomplete="new-password"
            helperText="At least 8 characters, including a letter and a number"
            errorText="At least 8 characters, including a letter and a number"
          >
            <ion-input-password-toggle slot="end"></ion-input-password-toggle>
          </ion-input>
          <ion-select formControlName="level" label="Your German level" labelPlacement="floating" fill="outline" interface="popover">
            @for (l of levels; track l.value) {
              <ion-select-option [value]="l.value">{{ l.label }}</ion-select-option>
            }
          </ion-select>

          @if (error()) {
            <ion-text color="danger"><p class="error" role="alert">{{ error() }}</p></ion-text>
          }

          <ion-button type="submit" expand="block" [disabled]="loading()">
            @if (loading()) { <ion-spinner name="dots"></ion-spinner> } @else { Create account }
          </ion-button>
        </form>

        <p class="switch">Already have an account? <a routerLink="/login" replaceUrl="true">Sign in</a></p>
      </div>
    </ion-content>
  `,
})
export class RegisterPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly levels: { value: Level; label: string }[] = [
    { value: 'A1', label: 'A1 – Complete beginner' },
    { value: 'A2', label: 'A2 – Elementary' },
    { value: 'B1', label: 'B1 – Intermediate' },
    { value: 'B2', label: 'B2 – Upper intermediate' },
  ];

  readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)]],
    level: ['A1' as Level],
  });

  async submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.loading()) return;
    this.loading.set(true);
    this.error.set(null);
    try {
      await this.auth.register(this.form.getRawValue());
      await this.router.navigateByUrl('/tabs/courses', { replaceUrl: true });
    } catch (err) {
      this.error.set(errorMessage(err));
    } finally {
      this.loading.set(false);
    }
  }
}
