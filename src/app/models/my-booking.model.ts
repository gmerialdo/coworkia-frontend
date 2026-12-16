export interface MyBookingResponse {
  id: number;
  siteName: string;
  zoneName: string;
  workspaceCode: string;
  startDate: string;
  slot: 'MORNING' | 'AFTERNOON';
  createdAt: string;
}
