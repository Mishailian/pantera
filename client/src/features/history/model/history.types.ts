export interface RequestStatusHistory {
  id: number;
  requestId: number;

  fromStatus: string | null;
  toStatus: string;

  changedById: number | null;
  changedAt: string;

  comment: string | null;
}
