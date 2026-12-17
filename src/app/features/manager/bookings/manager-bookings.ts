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
  upcomingBookings: ManagerBooking[] = [];
  pastBookings: ManagerBooking[] = [];
  activeTab: 'upcoming' | 'past' = 'upcoming';
  isLoading = true;
  errorMessage = '';
  currentSiteId: number | null = null;

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const siteId = Number(params.get('siteId'));
      if (!Number.isSafeInteger(siteId) || siteId <= 0) {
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
    this.upcomingBookings = [];
    this.pastBookings = [];
    this.managerBookingService.getManagerBookings(siteId).subscribe({
      next: (bookings) => {
        this.bookings = bookings;
        this.filterBookings();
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

  private filterBookings(): void {
    // Date du jour au format YYYY-MM-DD
    const today = new Date();
    const todayString =
      `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    this.upcomingBookings = this.bookings
      .filter(booking => booking.startDate >= todayString)
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
    this.pastBookings = this.bookings
      .filter(booking => booking.startDate < todayString)
      .sort((a, b) => b.startDate.localeCompare(a.startDate));
  }

  selectTab(tab: 'upcoming' | 'past'): void {
    this.activeTab = tab;
  }

  retry(): void {
    if (this.currentSiteId !== null) {
      this.loadBookings(this.currentSiteId);
    }
  }
}
