export interface DeletedRequest {
  id: number;
  originalId: number;

  deletedById: number | null;
  deletedAt: string;

  reason: string | null;
  snapshot: unknown;
}
