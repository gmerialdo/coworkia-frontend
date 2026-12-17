import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Occupancy } from '../../models/occupancy.model';
import { OccupancyHistory } from '../../models/occupancy-history.model';

@Injectable({ providedIn: 'root' })
export class OccupancyService {

  private readonly apiUrl = 'http://localhost:8080/api/sites';

  constructor(private readonly http: HttpClient) {}

  getDailyOccupancy(
    siteId: number,
    date: string
  ): Observable<Occupancy> {
    const params = new HttpParams().set('date', date);
    return this.http.get<Occupancy>(
      `${this.apiUrl}/${siteId}/occupancy`,
      { params }
    );
  }

  getOccupancyHistory(
    siteId: number,
    startDate: string,
    endDate: string
  ): Observable<OccupancyHistory> {
    const params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);
    return this.http.get<OccupancyHistory>(
      `${this.apiUrl}/${siteId}/occupancy/history`,
      { params }
    );
  }
}
