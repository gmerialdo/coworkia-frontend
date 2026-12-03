import { Component, OnInit, ChangeDetectorRef} from '@angular/core';
import { Router } from '@angular/router';
import { SiteService } from '../../../core/services/site.service';
import { Site } from '../../../models/site.model'

@Component({
  selector: 'app-site-list',
  standalone: true,
  imports: [],
  templateUrl: './site-list.html',
  styleUrl: './site-list.css'
})
export class SiteList implements OnInit {

  sites: Site[] = [];
  isLoading = true;
  errorMessage = '';

  constructor(
    private readonly siteService: SiteService,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {this.loadSites();}

  loadSites(): void {
    this.siteService.getSites().subscribe({
      next: (data) => {
        this.sites = data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Impossible de récupérer les sites.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  viewSite(siteId: number): void {void this.router.navigate(['/sites', siteId]);}
}
