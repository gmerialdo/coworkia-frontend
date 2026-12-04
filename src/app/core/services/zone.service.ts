import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Zone {
  id: number;
  name: string;
  description: string;
}

@Injectable({providedIn: 'root'})
export class ZoneService {

  private readonly apiUrl = 'http://localhost:8080/api';

  constructor(private readonly http: HttpClient) {}

  // récupération des zones d'un établissement
  getZonesBySite(siteId: number): Observable<Zone[]> {
    return this.http.get<Zone[]>(`${this.apiUrl}/sites/${siteId}/zones`);
  }
}
