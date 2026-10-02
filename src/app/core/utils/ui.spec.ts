import { HttpErrorResponse } from '@angular/common/http';
import { errorMessage, initials } from './ui';

describe('errorMessage', () => {
  it('explains when the API is unreachable', () => {
    expect(errorMessage(new HttpErrorResponse({ status: 0 }))).toContain("Can't reach the server");
  });

  it('uses the API error message', () => {
    const err = new HttpErrorResponse({ status: 409, error: { error: 'An account with this email already exists' } });
    expect(errorMessage(err)).toBe('An account with this email already exists');
  });

  it('prefers the first field error for validation failures', () => {
    const err = new HttpErrorResponse({
      status: 400,
      error: { error: 'Validation failed', details: { password: 'Password must contain a number' } },
    });
    expect(errorMessage(err)).toBe('Password must contain a number');
  });

  it('handles plain errors', () => {
    expect(errorMessage(new Error('boom'))).toBe('boom');
  });
});

describe('initials', () => {
  it('uses up to two initials', () => {
    expect(initials('Lukas Bauer')).toBe('LB');
    expect(initials('Anna Maria Weber')).toBe('AM');
    expect(initials('jerel')).toBe('J');
  });
});
