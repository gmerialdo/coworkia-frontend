import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { MyBookingService } from '../../core/services/my-booking.service';
import { MyBookingResponse } from '../../models/my-booking.model';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './my-bookings.html',
  styleUrl: './my-bookings.css'
})
export class MyBookings implements OnInit {

  private readonly myBookingService = inject(MyBookingService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly route = inject(ActivatedRoute);

  siteId!: number;

  bookings: MyBookingResponse[] = [];
  loading = false;
  errorMessage = '';
  activeTab: 'upcoming' | 'past' = 'upcoming';

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const siteId = Number(params.get('siteId'));
      if (!Number.isSafeInteger(siteId) || siteId <= 0) {
        this.errorMessage = 'Site invalide.';
        return;
      }
      this.siteId = siteId;
      this.loadMyBookings();
    });
  }

  loadMyBookings(): void {
    this.loading = true;
    this.errorMessage = '';
    this.myBookingService.getMyBookings(this.siteId).subscribe({
      next: (data) => {
        this.bookings = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = 'Impossible de récupérer vos réservations. Veuillez réessayer.';
        console.error('Erreur chargement réservations :', error);
        this.cdr.markForCheck();
      }
    });
  }

  get displayedBookings(): MyBookingResponse[] {
    return this.activeTab === 'upcoming'? this.upcomingBookings : this.pastBookings;
  }
  selectTab(tab: 'upcoming' | 'past'): void {
    this.activeTab = tab;
  }

  get upcomingBookings(): MyBookingResponse[] {
    const today = this.getToday();
    return this.bookings
      .filter(booking => booking.startDate >= today)
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  }

  get pastBookings(): MyBookingResponse[] {
    const today = this.getToday();
    return this.bookings
      .filter(booking => booking.startDate < today)
      .sort((a, b) => b.startDate.localeCompare(a.startDate));
  }

  private getToday(): string {
    const today = new Date();
    return [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0')
    ].join('-');
  }
}
