import { Component, ChangeDetectorRef } from '@angular/core';
import {
  FormBuilder,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  loginForm;
  errorMessage: string = '';
  isLoading: boolean = false;

  constructor(
    private readonly fb: FormBuilder,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef
  ) {
    this.loginForm = this.fb.nonNullable.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }
  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.errorMessage = '';
    this.isLoading = true;
    this.cdr.markForCheck();
    const credentials = this.loginForm.getRawValue();
    this.authService.login(credentials).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.role === 'ROLE_MANAGER' ||response.role === 'ROLE_USER') {
          this.cdr.markForCheck();
          void this.router.navigate(['/sites']);
        } else {
          this.authService.logout();
          this.errorMessage = 'Rôle utilisateur non reconnu.';
          this.cdr.markForCheck();
        }
      },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 401 || err.status === 403) {
          this.errorMessage =
            'Identifiant ou mot de passe incorrect.';
        } else {
          this.errorMessage =
            'Impossible de contacter le serveur. Réessayez ultérieurement.';
        }
        this.cdr.markForCheck();
      }
    });
  }
}
