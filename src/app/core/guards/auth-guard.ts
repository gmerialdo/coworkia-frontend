import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// Guard pour vérifier si l'utilisateur est authentifié

export const authGuard: CanActivateFn = () => {

  const authService = inject(AuthService);
  const router = inject(Router);

  // utilisateur authentifié : accès autorisé
  if (authService.isAuthenticated()) {return true;}
  // utilisateur non authentifié : redirection vers la page de login
  return router.createUrlTree(['/login']);
};
