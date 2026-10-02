import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionStore } from './session.store';

export const authGuard: CanActivateFn = () =>
  inject(SessionStore).isLoggedIn() || inject(Router).createUrlTree(['/welcome']);

export const guestGuard: CanActivateFn = () =>
  !inject(SessionStore).isLoggedIn() || inject(Router).createUrlTree(['/tabs/home']);

export const adminGuard: CanActivateFn = () =>
  inject(SessionStore).isAdmin() || inject(Router).createUrlTree(['/tabs/home']);
