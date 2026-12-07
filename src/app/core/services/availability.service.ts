import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { WorkspaceAvailability } from '../../models/availability.model';

@Injectable({
  providedIn: 'root'
})
export class AvailabilityService {

  private readonly apiUrl = 'http://localhost:8080/api';

  constructor(private readonly http: HttpClient) {}

  getAvailability(
    siteId: number,
    date: string,
    slot: 'MORNING' | 'AFTERNOON'
  ): Observable<WorkspaceAvailability[]> {
    const params = new HttpParams()
      .set('date', date)
      .set('slot', slot);
    return this.http.get<WorkspaceAvailability[]>(
      `${this.apiUrl}/sites/${siteId}/availability`,
      { params }
    );
  }
}
