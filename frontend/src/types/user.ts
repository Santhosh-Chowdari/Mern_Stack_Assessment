export type Role = 'Admin' | 'Manager' | 'User';
export type UserStatus = 'active' | 'inactive';

export interface AuditRef {
  _id: string;
  name: string;
  email: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string | null;
  createdBy?: AuditRef | null;
  updatedBy?: AuditRef | null;
}

export interface PaginatedUsers {
  items: User[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  roleDistribution: Array<{ role: Role; count: number }>;
}
