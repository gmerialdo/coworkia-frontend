import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { OccupancyService } from '../../../core/services/occupancy.service';
import type { Occupancy as OccupancyModel } from '../../../models/occupancy.model';
import type { OccupancyHistory } from '../../../models/occupancy-history.model';

@Component({
  selector: 'app-occupancy',
  standalone: true,
  imports: [DatePipe, DecimalPipe],
  templateUrl: './occupancy.html',
  styleUrl: './occupancy.css',
})
export class Occupancy implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly occupancyService = inject(OccupancyService);
  private readonly cdr = inject(ChangeDetectorRef);

  siteId: number | null = null;
  selectedDate = this.getToday();
  startDate = this.getFirstDayOfMonth();
  endDate = this.getToday();
  dailyOccupancy: OccupancyModel | null = null;
  occupancyHistory: OccupancyHistory | null = null;
  isLoadingDaily = false;
  isLoadingHistory = false;
  dailyErrorMessage = '';
  historyErrorMessage = '';

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const siteId = Number(params.get('siteId'));
      if (!Number.isSafeInteger(siteId) || siteId <= 0) {
        this.dailyErrorMessage = 'Site invalide.';
        this.cdr.markForCheck();
        return;
      }
      this.siteId = siteId;
      this.loadDailyOccupancy();
      this.loadHistory();
    });
  }

  private getToday(): string {
    return this.formatDate(new Date());
  }

  private getFirstDayOfMonth(): string {
    const today = new Date();

    return this.formatDate(
      new Date(today.getFullYear(), today.getMonth(), 1)
    );
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  loadDailyOccupancy(): void {
    if (this.siteId === null || !this.selectedDate) {
      return;
    }
    this.isLoadingDaily = true;
    this.dailyErrorMessage = '';
    this.dailyOccupancy = null;
    this.occupancyService
      .getDailyOccupancy(this.siteId, this.selectedDate)
      .subscribe({
        next: occupancy => {
          this.dailyOccupancy = occupancy;
          this.isLoadingDaily = false;
          this.cdr.markForCheck();
        },
        error: (error: HttpErrorResponse) => {
          this.isLoadingDaily = false;
          this.dailyErrorMessage = this.getErrorMessage(error);
          this.cdr.markForCheck();
        }
      });
  }

  loadHistory(): void {
    if (this.siteId === null || !this.startDate || !this.endDate) {
      return;
    }
    this.historyErrorMessage = '';
    if (this.startDate > this.endDate) {
      this.historyErrorMessage = 'La date de début doit précéder la date de fin.';
      this.occupancyHistory = null;
      return;
    }
    this.isLoadingHistory = true;
    this.occupancyHistory = null;
    this.occupancyService
      .getOccupancyHistory(
        this.siteId,
        this.startDate,
        this.endDate
      )
      .subscribe({
        next: history => {
          this.occupancyHistory = history;
          this.isLoadingHistory = false;
          this.cdr.markForCheck();
        },
        error: (error: HttpErrorResponse) => {
          this.isLoadingHistory = false;
          this.historyErrorMessage = this.getErrorMessage(error);
          this.cdr.markForCheck();
        }
      });
  }

  private getErrorMessage(error: HttpErrorResponse): string {
    switch (error.status) {
      case 401:
        return 'Votre session a expiré. Veuillez vous reconnecter.';
      case 403:
        return 'Vous n\'avez pas les droits nécessaires.';
      case 404:
        return 'Le site demandé est introuvable.';
      default:
        return 'Impossible de charger les données d\'occupation.';
    }
  }
}
