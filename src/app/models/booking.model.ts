export interface BookingRequest {
  workspaceId: number;
  startDate: string;
  slot: 'MORNING' | 'AFTERNOON';
}

export interface BookingResponse {
  id: number;
  workspaceCode: string;
  startDate: string;
  slot: 'MORNING' | 'AFTERNOON';
}
