export interface UserRole {
  id: number;
  name: string;
  description: string | null;
}

export interface CurrentUser {
  id: number;
  number: string;
  full_name: string;
  is_active: boolean;
  role: UserRole;
  permissions: string[];
}
