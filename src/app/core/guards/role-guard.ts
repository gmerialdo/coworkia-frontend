import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// Guard pour vérifier le rôle de l'utilisateur authentifié

export const roleGuard: CanActivateFn = (route) => {

  const authService = inject(AuthService);
  const router = inject(Router);

  const expectedRole = route.data['role'];

  // redirection si l'utilisateur n'est pas authentifié
  if (!authService.isAuthenticated()) {return router.createUrlTree(['/login']);}

  // redirection si l'utilisateur a le rôle attendu
  if (authService.hasRole(expectedRole)) {return true;}

  // redirections sinon selon le rôle réel
  if (authService.hasRole('ROLE_MANAGER')) {return router.createUrlTree(['/manager']);}
  return router.createUrlTree(['/sites']);
};
