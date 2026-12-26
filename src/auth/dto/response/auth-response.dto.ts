import { UserRole } from '@prisma/client';

export class AuthResponse {
  id!: number;
  email!: string;
  createdAt!: Date;
  role!: UserRole;
}
