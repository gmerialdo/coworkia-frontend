import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ManagerBookingService } from '../../../core/services/manager-booking.service';
import type { ManagerBooking } from '../../../models/manager-booking.model';

@Component({
  selector: 'app-manager-bookings',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './manager-bookings.html',
  styleUrl: './manager-bookings.css',
})
export class ManagerBookings implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly managerBookingService = inject(ManagerBookingService);
  private readonly cdr = inject(ChangeDetectorRef);

  bookings: ManagerBooking[] = [];
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const siteId = Number(params.get('siteId'));
      this.bookings = [];
      this.isLoading = true;
      this.errorMessage = '';
      if (!Number.isSafeInteger(siteId) || siteId <= 0) {
        this.errorMessage = 'Site invalide.';
        this.isLoading = false;
        return;
      }
      this.loadBookings(siteId);
    });
  }

  private loadBookings(siteId: number): void {
    this.managerBookingService.getManagerBookings(siteId).subscribe({
      next: (bookings) => {
        this.bookings = bookings;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Impossible de charger les réservations.';
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }
}
