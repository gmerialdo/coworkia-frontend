import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {

  const authService = inject(AuthService);
  const token = authService.getToken();

  // ne pas modifier les requêtes sans token
  if (!token) {
    return next(req);
  }

  // ne transmettre le JWT qu'à notre API
  if (!req.url.startsWith('http://localhost:8080/api/')) {
    return next(req);
  }

  // ajouter le header Authorization
  const authReq = req.clone({
    setHeaders: {
      Authorization: `${authService.getTokenType()} ${token}`
    }
  });

  return next(authReq);
};
