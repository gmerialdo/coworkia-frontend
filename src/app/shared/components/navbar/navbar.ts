import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { SiteService } from '../../../core/services/site.service';
import type { Site } from '../../../models/site.model';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar {

  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly siteService = inject(SiteService);

  siteId: number | null = null;
  siteName = '';

  ngOnInit(): void {
    this.updateSite();
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.updateSite();
    });
  }

  updateSite(): void {
    const match = this.router.url.match(/\/sites\/(\d+)/);
    const newSiteId = match ? Number(match[1]) : null;
    if (newSiteId === this.siteId) {
      return;
    }
    this.siteId = newSiteId;
    this.siteName = '';
    if (this.siteId !== null) {
      this.siteService.getSites().subscribe({
        next: (sites: Site[]) => {
          this.siteName = sites.find(site => site.id === this.siteId)?.name ?? '';
        }
      });
    }
  }

  get isLoggedIn(): boolean {
    return this.authService.isAuthenticated();
  }

  get isManager(): boolean {
    return this.authService.getRole() === 'ROLE_MANAGER';
  }

  logout(): void {
    this.authService.logout();
    void this.router.navigate(['/login']);
  }
}
