export interface ManagerBooking {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  zoneName: string;
  workspaceCode: string;
  startDate: string;
  slot: 'MORNING' | 'AFTERNOON';
}
