export interface UserStats {
  id: number;
  userId: number;

  requestsCreated: number;
  requestsDeleted: number;
  requestsApproved: number;
  requestsArchived: number;

  requestsAssignedToMe: number;
  requestsSignedByMe: number;
  requestsArchivedByMe: number;

  phoneChanges: number;
  nameChanges: number;

  updatedAt: string;
}
