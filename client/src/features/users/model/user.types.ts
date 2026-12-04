export interface UserRole {
  id: number;
  name: string;
  description: string | null;
}

export interface User {
  id: number;
  number: string;
  full_name: string;
  is_active: boolean;
  role: UserRole;
  created_at: string;
  updated_at: string;
}
