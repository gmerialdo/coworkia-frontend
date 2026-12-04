import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ZoneService, Zone } from '../../../core/services/zone.service';
import { WorkspaceService, Workspace } from '../../../core/services/workspace.service';

@Component({
  selector: 'app-site-map',
  imports: [],
  templateUrl: './site-map.html',
  styleUrl: './site-map.css',
})
export class SiteMap implements OnInit {

  siteId!: number;

  zones: Zone[] = [];
  workspacesByZone: { [zoneId: number]: Workspace[] } = {};

  selectedZone: Zone | null = null;

  isLoading = false;
  isLoadingWorkspaces = false;
  errorMessage = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly zoneService: ZoneService,
    private readonly workspaceService: WorkspaceService
  ) {}

  ngOnInit(): void {
    this.siteId = Number(this.route.snapshot.paramMap.get('siteId'));
    this.loadZones();
  }

  loadZones(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.zoneService.getZonesBySite(this.siteId).subscribe({
      next: (zones) => {
        this.zones = zones;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les zones.';
        this.isLoading = false;
      }
    });
  }

  getZoneCode(name: string): string {
    return name.normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .substring(0, 2)
      .toUpperCase();
  }

  selectZone(zone: Zone): void {
    this.selectedZone = zone;
    this.errorMessage = '';
    // ne pas recharger les espaces déjà récupérés
    if (this.workspacesByZone[zone.id] !== undefined) {
      return;
    }
    this.loadWorkspaces(zone.id);
  }

  loadWorkspaces(zoneId: number): void {
    this.isLoadingWorkspaces = true;
    this.workspaceService.getWorkspacesByZone(zoneId).subscribe({
      next: (workspaces) => {
        this.workspacesByZone[zoneId] = workspaces;
        this.isLoadingWorkspaces = false;
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les espaces.';
        this.isLoadingWorkspaces = false;
      }
    });
  }

  clearSelection(): void {
    this.selectedZone = null;
    this.errorMessage = '';
  }
}
