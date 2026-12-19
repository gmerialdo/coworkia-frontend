import { ChangeDetectorRef, Component, DestroyRef, inject, Output, EventEmitter, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { ZoneService } from '../../../core/services/zone.service';
import { WorkspaceService } from '../../../core/services/workspace.service';
import { AvailabilityService } from '../../../core/services/availability.service';
import { AuthService } from '../../../core/services/auth.service';
import { SiteService } from '../../../core/services/site.service';
import type { WorkspaceAvailability } from '../../../models/availability.model';
import type { Workspace } from '../../../models/workspace.model';
import type { Zone } from '../../../models/zone.model';
import { Site } from '../../../models/site.model';
import { Bookings } from '../../../features/bookings/bookings';

@Component({
  selector: 'app-site-map',
  standalone: true,
  imports: [FormsModule, Bookings],
  templateUrl: './site-map.html',
  styleUrl: './site-map.css',
})
export class SiteMap implements OnInit {

  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly zoneService = inject(ZoneService);
  private readonly workspaceService = inject(WorkspaceService);
  private readonly availabilityService = inject(AvailabilityService);
  siteId!: number;

  @Output() workspaceSelected = new EventEmitter<{
    workspaceId: number;
    workspaceCode: string;
    date: string;
    slot: 'MORNING' | 'AFTERNOON';
  }>();

  zones: Zone[] = [];
  workspacesByZone: { [zoneId: number]: Workspace[] } = {};
  selectedZone: Zone | null = null;
  selectedWorkspaceId: number | null = null;
  selectedDate = '';
  selectedSlot: 'MORNING' | 'AFTERNOON' | null = null;
  minDate = '';
  availabilityByWorkspaceId: { [workspaceId: number]: boolean } = {};
  private availabilityRequestId = 0;
  private readonly siteService = inject(SiteService);
  site: Site | null = null;
  siteName = '';
  isSiteVerified = false;
  isLoading = false;
  isLoadingWorkspaces = false;
  isLoadingAvailability = false;
  isAvailabilityLoaded = false;
  isBookingMode = false;
  loadingWorkspacesByZone: { [zoneId: number]: boolean } = {};
  errorMessage = '';
  isManager = false;
  private readonly authService = inject(AuthService);

  ngOnInit(): void {
    this.siteId = Number(this.route.snapshot.paramMap.get('siteId'));
    if (!Number.isSafeInteger(this.siteId) || this.siteId <= 0) {
      this.errorMessage = 'Identifiant du site manquant ou invalide.';
      return;
    }
    const today = new Date();
    this.minDate = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0')
    ].join('-');
    // vérification des droits avant de charger les données du site
    this.siteService.getSiteById(this.siteId).subscribe({
      next: (site) => {
        this.site = site;
        this.siteName = site.name;
        this.isManager = this.authService.getRole() === 'ROLE_MANAGER';
        this.isSiteVerified = true;
        if (!this.isManager) {
          this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
            this.setBookingMode(params.get('mode') === 'booking');
          });
        }
        // chargement uniquement après validation de l'accès
        this.loadZones();
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage = error.status === 403 || error.status === 404 ? 'Vous n\'avez pas accès à ce site.' : 'Impossible de vérifier les droits d\'accès au site.';
        this.cdr.markForCheck();
      }
    });
  }

  toggleBooking(): void {
    if (!this.isSiteVerified || this.isManager) {
      return;
    }
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { mode: this.isBookingMode ? null : 'booking' },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  private setBookingMode(isBookingMode: boolean): void {
    if (this.isBookingMode === isBookingMode) {
      return;
    }
    this.isBookingMode = isBookingMode;
    if (isBookingMode) {
      this.loadAvailability();
    } else {
      this.availabilityRequestId++;
      this.isAvailabilityLoaded = false;
      this.isLoadingAvailability = false;
      this.availabilityByWorkspaceId = {};
    }
    this.cdr.markForCheck();
  }

  loadZones(): void {
    if (!Number.isSafeInteger(this.siteId) || this.siteId <= 0) {
      this.errorMessage = 'Identifiant du site manquant ou invalide.';
      return;
    }
    this.isLoading = true;
    this.errorMessage = '';
    this.zoneService.getZonesBySite(this.siteId).subscribe({
      next: (zones) => {
        this.zones = zones;
        const requests = zones.map(zone => this.workspaceService.getWorkspacesByZone(zone.id));
        if (requests.length === 0) {
          this.isLoading = false;
          this.cdr.markForCheck();
          return;
        }
        forkJoin(requests).subscribe({
          next: (results) => {
            zones.forEach((zone, index) => {
              this.workspacesByZone[zone.id] = results[index];
            });
            this.isLoading = false;
            if (this.isBookingMode && this.selectedDate && this.selectedSlot) {
              this.loadAvailability();
            }
            this.cdr.markForCheck();
          },
          error: () => {
            this.errorMessage = 'Impossible de charger les espaces.';
            this.isLoading = false;
            this.cdr.markForCheck();
          }
        });
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les zones.';
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }
  getSelectedWorkspaceCode(): string {
    if (this.selectedWorkspaceId === null || !this.selectedZone) {
      return '';
    }
    return (
      this.workspacesByZone[this.selectedZone.id]
        ?.find(workspace => workspace.id === this.selectedWorkspaceId)
        ?.code ?? ''
    );
  }

  onDateChange(): void {
    this.selectedWorkspaceId = null;
    this.errorMessage = '';
    this.loadAvailability();
  }

  onSlotChange(): void {
    this.selectedWorkspaceId = null;
    this.errorMessage = '';
    this.loadAvailability();
  }

  loadAvailability(): void {
    const requestId = ++this.availabilityRequestId;
    if (!this.selectedDate || !this.selectedSlot) {
      this.isAvailabilityLoaded = false;
      this.availabilityByWorkspaceId = {};
      this.isLoadingAvailability = false;
      return;
    }
    this.isLoadingAvailability = true;
    this.isAvailabilityLoaded = false;
    this.availabilityByWorkspaceId = {};
    this.errorMessage = '';
    const workspaceRequests = this.zones.map(zone => {
      if (this.workspacesByZone[zone.id] !== undefined) {
        return of(this.workspacesByZone[zone.id]);
      }
      return this.workspaceService.getWorkspacesByZone(zone.id);
    });
    forkJoin({
      availability: this.availabilityService.getAvailability(
        this.siteId,
        this.selectedDate,
        this.selectedSlot
      ),
      workspaces: workspaceRequests.length > 0 ? forkJoin(workspaceRequests) : of([] as Workspace[][])
    }).subscribe({
      next: (result) => {
        if (requestId !== this.availabilityRequestId) {
          return;
        }
        this.zones.forEach((zone, index) => {
          this.workspacesByZone[zone.id] = result.workspaces[index];
        });
        this.availabilityByWorkspaceId = {};
        result.availability.forEach((item: WorkspaceAvailability) => {
          this.availabilityByWorkspaceId[item.workspaceId] = item.available;
        });
        this.isAvailabilityLoaded = true;
        this.isLoadingAvailability = false;
        this.cdr.markForCheck();
      },
      error: () => {
        if (requestId !== this.availabilityRequestId) {
          return;
        }
        this.errorMessage = 'Impossible de charger les disponibilités.';
        this.isLoadingAvailability = false;
        this.isAvailabilityLoaded = false;
        this.cdr.markForCheck();
      }
    });
  }

  getAvailableCount(zoneId: number): number {
    const workspaces = this.workspacesByZone[zoneId] || [];
    return workspaces.filter(workspace => this.availabilityByWorkspaceId[workspace.id] === true).length;
  }

  getWorkspaceCount(zoneId: number): number {
    return (this.workspacesByZone[zoneId] || []).length;
  }

  getZoneStatus(zoneId: number): string {
    if (!this.isAvailabilityLoaded || this.workspacesByZone[zoneId] === undefined) {
      return 'unknown';
    }
    const total = this.getWorkspaceCount(zoneId);
    if (total === 0) {
      return 'unknown';
    }
    return this.getAvailableCount(zoneId) > 0 ? 'available' : 'unavailable';
  }

  isWorkspaceAvailable(workspaceId: number): boolean {
    return this.availabilityByWorkspaceId[workspaceId] === true;
  }

  selectZone(zone: Zone): void {
    this.selectedZone = zone;
    this.errorMessage = '';
    if (this.workspacesByZone[zone.id] !== undefined) {
      return;
    }
    this.loadWorkspaces(zone.id);
  }

  loadWorkspaces(zoneId: number): void {
    if (this.workspacesByZone[zoneId] !== undefined || this.loadingWorkspacesByZone[zoneId]) {
      return;
    }
    this.loadingWorkspacesByZone[zoneId] = true;
    this.isLoadingWorkspaces = true;
    this.workspaceService.getWorkspacesByZone(zoneId).subscribe({
      next: (workspaces) => {
        this.workspacesByZone[zoneId] = workspaces;
        this.loadingWorkspacesByZone[zoneId] = false;
        this.isLoadingWorkspaces = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loadingWorkspacesByZone[zoneId] = false;
        this.isLoadingWorkspaces = false;
        this.errorMessage = 'Impossible de charger les espaces.';
        this.cdr.markForCheck();
      }
    });
  }

  selectWorkspace(workspaceId: number): void {
    if ( !this.isBookingMode || !this.isAvailabilityLoaded || !this.selectedDate || !this.selectedSlot) {
      return;
    }
    if (!this.isWorkspaceAvailable(workspaceId)) {
      return;
    }
    this.selectedWorkspaceId = workspaceId;
    this.errorMessage = '';
    this.cdr.markForCheck();
  }

  onBookingCompleted(): void {
    this.selectedWorkspaceId = null;
    this.loadAvailability();
  }

  clearSelection(): void {
    this.selectedZone = null;
    this.errorMessage = '';
  }
}
