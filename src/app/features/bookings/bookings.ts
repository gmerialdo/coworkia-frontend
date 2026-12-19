import { ChangeDetectorRef, Component, inject, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { BookingService } from '../../core/services/booking.service';
import type { BookingRequest } from '../../models/booking.model';

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [],
  templateUrl: './bookings.html',
  styleUrl: './bookings.css',
})
export class Bookings {

  private readonly bookingService = inject(BookingService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly router = inject(Router);

  @Input({ required: true }) siteId!: number;

  @Input() selectedDate = '';

  @Input() selectedSlot: 'MORNING' | 'AFTERNOON' | null = null;

  @Input() selectedWorkspaceId: number | null = null;

  @Input() workspaceCode = '';

  @Output() availabilityRefreshRequested = new EventEmitter<void>();

  isBookingSubmitting = false;
  errorMessage = '';

  // confirmation de la réservation
  confirmBooking(): void {
    if (
      this.selectedWorkspaceId === null ||
      !this.selectedDate ||
      !this.selectedSlot ||
      this.isBookingSubmitting
    ) {
      return;
    }
    const request: BookingRequest = {
      workspaceId: this.selectedWorkspaceId,
      startDate: this.selectedDate,
      slot: this.selectedSlot
    };
    this.isBookingSubmitting = true;
    this.errorMessage = '';
    this.bookingService.createBooking(this.siteId, request).subscribe({
      next: (response) => {
        this.isBookingSubmitting = false;
        this.availabilityRefreshRequested.emit();
        this.cdr.markForCheck();
        void this.router.navigate(
          ['/sites', this.siteId, 'my-bookings'],
          {
            state:{
              successMessage: `Réservation confirmée pour l'espace ${response.workspaceCode}.`
            }
          }
        );
      },
      error: (error) => {
        this.isBookingSubmitting = false;
        if (error.status === 400) {
          this.errorMessage =
            'La date ou les informations de réservation sont invalides.';
        } else if (error.status === 403) {
          this.errorMessage =
            'Vous ne disposez pas des droits nécessaires pour réserver.';
        } else if (error.status === 409) {
          this.errorMessage = 'Cet espace vient d\'être réservé par un autre utilisateur. Veuillez en choisir un autre.';
          this.availabilityRefreshRequested.emit();
        } else {
          this.errorMessage = 'Une erreur est survenue lors de la réservation.';
        }
        this.cdr.markForCheck();
      }
    });
  }
}
