import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('user_nombre');
        localStorage.removeItem('user_email');
        localStorage.removeItem('user_rol');
        router.navigate(['/login']);
      }

      return throwError(() => error);
    })
  );
};
