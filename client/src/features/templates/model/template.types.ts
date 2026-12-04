export interface RequestTemplate {
  id: number;
  userId: number;

  comment: string | null;

  items: unknown[];
  signers: unknown[];

  createdAt: string;
}
