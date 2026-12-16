import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MyBookingResponse } from '../../models/my-booking.model';

@Injectable({providedIn: 'root'})
export class MyBookingService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:8080/api/sites';

  getMyBookings(siteId: number): Observable<MyBookingResponse[]> {
    return this.http.get<MyBookingResponse[]>(
      `${this.apiUrl}/${siteId}/bookings/my-bookings`
    );
  }
}
