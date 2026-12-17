import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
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
  currentSiteId: number | null = null;

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const siteId = Number(params.get('siteId'));
      if (!Number.isSafeInteger(siteId) || siteId <= 0) {
        this.bookings = [];
        this.errorMessage = 'Site invalide.';
        this.isLoading = false;
        this.cdr.markForCheck();
        return;
      }
      this.currentSiteId = siteId;
      this.loadBookings(siteId);
    });
  }

  private loadBookings(siteId: number): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.bookings = [];
    this.managerBookingService.getManagerBookings(siteId).subscribe({
      next: (bookings) => {
        this.bookings = bookings;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.isLoading = false;
        switch (error.status) {
          case 401:
            this.errorMessage = 'Votre session a expiré. Veuillez vous reconnecter.';
            break;
          case 403:
            this.errorMessage = 'Vous n’avez pas les droits nécessaires pour consulter ces réservations.';
            break;
          case 404:
            this.errorMessage = 'Le site demandé est introuvable.';
            break;
          default:
            this.errorMessage = 'Une erreur est survenue lors du chargement des réservations.';
        }
        this.cdr.markForCheck();
      },
    });
  }

  retry(): void {
    if (this.currentSiteId !== null) {
      this.loadBookings(this.currentSiteId);
    }
  }
}
