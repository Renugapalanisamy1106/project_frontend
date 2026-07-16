import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const toastService = inject(ToastService);

  return next(req).pipe(
    catchError(err => {
      if ([401, 403].includes(err.status)) {
        authService.logout();
      }

      const error = err.error?.message || err.error?.error || err.statusText;
      toastService.showError(error || 'An unexpected error occurred.');
      return throwError(() => new Error(error));
    })
  );
};
