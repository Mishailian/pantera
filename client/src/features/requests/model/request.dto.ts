import type { UserMinDTO } from "@/features/users/model/user.dto";

export type RequestStatus = "undeclared" | "active" | "archived";

export type RequestDepartment = "supply" | "rezo";

export interface RequestItemDTO {
  id: number;
  request_id: number;

  name: string;
  unit: string;
  quantity: number;

  description: string | null;
  deadline: string | null;

  is_done: boolean;
  work_status: string;

  assigned_to_id: number | null;
  assigned_to_user: UserMinDTO | null;

  created_at: string | null;
}

export interface RequestDTO {
  id: number;

  status: RequestStatus;
  department: RequestDepartment;

  comment: string | null;
  is_edited: boolean;

  created_by_id: number;
  approved_by_id: number | null;
  archived_by_id: number | null;
  assigned_to_id: number | null;

  created_at: string | null;
  updated_at: string | null;
  approved_at: string | null;
  closed_at: string | null;
  archived_at: string | null;

  created_at_formatted: string | null;
  updated_at_formatted: string | null;
  approved_at_formatted: string | null;
  closed_at_formatted: string | null;
  archived_at_formatted: string | null;

  items_count: number;
  items_preview: RequestItemDTO[];
  items: RequestItemDTO[];

  assigned_usernames: string[];

  created_by_user: UserMinDTO | null;
  approved_by_user: UserMinDTO | null;
  archived_by_user: UserMinDTO | null;
  assigned_to_user: UserMinDTO | null;

  assigned_to_at_archive_id: number | null;
  assigned_to_at_archive_user: UserMinDTO | null;
}

export interface RequestsPageDTO {
  items: RequestDTO[];

  page: number;
  per_page: number;
  total: number;
  pages: number;

  has_next: boolean;
  has_prev: boolean;

  next_page: number | null;
  prev_page: number | null;
}
