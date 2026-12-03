import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

// correspondance avec LoginRequest.java du Backend
export interface LoginRequest {
  username: string;
  password: string;
}

// correspondance avec LoginResponse.java du Backend
export interface LoginResponse {
  token: string;
  tokenType: string;
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly apiUrl = 'http://localhost:8080/api/auth';
  private readonly TOKEN_KEY = 'coworkia_token';
  private readonly TOKEN_TYPE_KEY = 'coworkia_token_type';
  private readonly ROLE_KEY = 'coworkia_role';

  constructor(private readonly http: HttpClient) {}

  // authentification auprès du Backend
  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.apiUrl}/login`,
      credentials
    ).pipe(
      tap(response => {
        sessionStorage.setItem(this.TOKEN_KEY, response.token);
        sessionStorage.setItem(this.TOKEN_TYPE_KEY, response.tokenType);
        sessionStorage.setItem(this.ROLE_KEY, response.role);
      })
    );
  }

  // récupération du JWT
  getToken(): string | null {return sessionStorage.getItem(this.TOKEN_KEY);}

  // récupération du type de token
  getTokenType(): string {return sessionStorage.getItem(this.TOKEN_TYPE_KEY) ?? 'Bearer';}

  // récupération du rôle
  getRole(): string | null {return sessionStorage.getItem(this.ROLE_KEY);}

  // vérification de l'authentification
  isAuthenticated(): boolean {return this.getToken() !== null;}

  // vérification du rôle
  hasRole(role: string): boolean {
    return this.getRole() === role;
  }

  // déconnexion
  logout(): void {
    sessionStorage.removeItem(this.TOKEN_KEY);
    sessionStorage.removeItem(this.TOKEN_TYPE_KEY);
    sessionStorage.removeItem(this.ROLE_KEY);
  }
}
