export type BookingSlot = 'MORNING' | 'AFTERNOON';

export interface BookingRequest {
  workspaceId: number;
  startDate: string;
  slot: BookingSlot;
}

export interface Booking {
  id: number;
  workspaceCode: string;
  startDate: string;
  slot: BookingSlot;
}
