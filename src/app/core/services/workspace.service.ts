import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Workspace {
  id: number;
  code: string;
  zoneId: number;
}

@Injectable({providedIn: 'root'})
export class WorkspaceService {

  private readonly apiUrl = 'http://localhost:8080/api';

  constructor(private readonly http: HttpClient) {}

  // récupération des espaces d'une zone
  getWorkspacesByZone(zoneId: number): Observable<Workspace[]> {
    return this.http.get<Workspace[]>(`${this.apiUrl}/zones/${zoneId}/workspaces`);
  }
}
