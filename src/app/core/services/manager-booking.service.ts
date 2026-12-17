import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ManagerBooking } from '../../models/manager-booking.model';

@Injectable({providedIn: 'root'})
export class ManagerBookingService {

  private readonly apiUrl = 'http://localhost:8080/api';

  constructor(private readonly http: HttpClient) {}

  getManagerBookings(siteId: number): Observable<ManagerBooking[]> {
    return this.http.get<ManagerBooking[]>(
      `${this.apiUrl}/sites/${siteId}/bookings`
    );
  }
}
