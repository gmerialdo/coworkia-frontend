import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import type { Zone } from '../../models/zone.model';

@Injectable({providedIn: 'root'})
export class ZoneService {

  private readonly apiUrl = 'http://localhost:8080/api';

  constructor(private readonly http: HttpClient) {}

  // récupération des zones d'un établissement
  getZonesBySite(siteId: number): Observable<Zone[]> {
    return this.http.get<Zone[]>(`${this.apiUrl}/sites/${siteId}/zones`);
  }
}
