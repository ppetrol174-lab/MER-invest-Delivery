

export type UserRole = 'user';
export type UserStatus = 'active' | 'inactive';

export interface AppUser {

  id: number;
  permission?: string | number;
  username: string;
  fullName: string;
  email: string;
  status: UserStatus;
  createdAt: string;
  avatar?: string;
}
