import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import type { WorkspaceAvailability } from '../../models/availability.model';
import type { Workspace } from '../../models/workspace.model';

@Injectable({ providedIn: 'root' })
export class WorkspaceService {

  private readonly apiUrl = 'http://localhost:8080/api';

  constructor(private readonly http: HttpClient) {}

  // récupération des espaces d'une zone
  getWorkspacesByZone(zoneId: number): Observable<Workspace[]> {
    return this.http.get<Workspace[]>(
      `${this.apiUrl}/zones/${zoneId}/workspaces`
    );
  }

  // récupération des disponibilités d'un site
  getAvailability(
    siteId: number,
    date: string,
    slot: 'MORNING' | 'AFTERNOON'
  ): Observable<WorkspaceAvailability[]> {
    return this.http.get<WorkspaceAvailability[]>(
      `${this.apiUrl}/sites/${siteId}/availability`,
      {
        params: { date, slot }
      }
    );
  }

}
