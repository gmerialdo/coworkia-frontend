export interface Workspace {
  id: number;
  code: string;
  zoneId: number;
}

export interface WorkspaceAvailability {
  workspaceId: number;
  code: string;
  available: boolean;
}
