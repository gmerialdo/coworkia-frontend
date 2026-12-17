import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SiteService } from '../../../core/services/site.service';
import type { Site } from '../../../models/site.model';

@Component({
  selector: 'app-site-detail',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './site-detail.html',
  styleUrl: './site-detail.css',
})
export class SiteDetail implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly siteService = inject(SiteService);
  private readonly cdr = inject(ChangeDetectorRef);

  site: Site | null = null;
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const siteId = Number(params.get('siteId'));
      this.site = null;
      this.isLoading = true;
      this.errorMessage = '';
      if (!Number.isSafeInteger(siteId) || siteId <= 0) {
        this.errorMessage = 'Site invalide.';
        this.isLoading = false;
        return;
      }
      this.siteService.getSiteById(siteId).subscribe({
        next: site => {
          this.site = site;
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: (error) => {
          if (error.status === 403) {
            this.errorMessage = 'Vous n’avez pas accès à ce site.';
          } else if (error.status === 401) {
            this.errorMessage = 'Votre session a expiré. Veuillez vous reconnecter.';
          } else {
            this.errorMessage = 'Impossible de charger les informations du site.';
          }
          this.isLoading = false;
          this.cdr.markForCheck();
        }
      });
    });
  }
}
