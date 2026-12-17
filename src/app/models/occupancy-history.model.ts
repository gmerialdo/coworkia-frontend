import { Occupancy } from './occupancy.model';

export interface OccupancyHistory {
  siteId: number;
  startDate: string;
  endDate: string;
  history: Occupancy[];
}
