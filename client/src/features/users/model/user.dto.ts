export interface RoleDTO {
  id: number;
  name: string;
  description: string | null;
}

// Ответ serialize_user()
export interface UserDTO {
  id: number;
  full_name: string;
  number: string;
  is_active: boolean;

  roles: RoleDTO[];

  created_at: string | null;
  updated_at: string | null;
}

// Ответ serialize_user_min()
export interface UserMinDTO {
  id: number;
  full_name: string;
  number: string;

  role: string | null;
  role_label: string | null;
}
