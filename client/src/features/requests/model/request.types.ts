export type RequestStatus = string;
export type ItemWorkStatus = string;

export interface RequestItem {
  id: number;
  requestId: number;

  name: string;
  unit: string;
  quantity: string;

  description: string | null;
  deadline: string | null;

  isDone: boolean;
  workStatus: ItemWorkStatus;

  assignedToId: number | null;
  createdAt: string;
}

export interface SupplyRequest {
  id: number;

  status: RequestStatus;
  department: string;
  comment: string | null;
  isEdited: boolean;

  createdAt: string;
  updatedAt: string;

  createdById: number | null;
  approvedById: number | null;
  archivedById: number | null;
  assignedToId: number | null;
  assignedToAtArchiveId: number | null;

  approvedAt: string | null;
  closedAt: string | null;
  archivedAt: string | null;

  items: RequestItem[];
}
