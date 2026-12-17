import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BookingRequest, BookingResponse } from '../../models/booking.model';
import { ManagerBooking } from '../../models/manager-booking.model';

@Injectable({providedIn: 'root'})
export class BookingService {

  private readonly apiUrl = 'http://localhost:8080/api';

  constructor(private readonly http: HttpClient) {}

  createBooking(
    siteId: number,
    request: BookingRequest
  ): Observable<BookingResponse> {
    return this.http.post<BookingResponse>(
      `${this.apiUrl}/sites/${siteId}/bookings`,
      request
    );
  }
}
