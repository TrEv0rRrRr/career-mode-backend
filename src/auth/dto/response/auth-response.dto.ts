import { UserRole } from '@prisma/client';

export class AuthResponse {
  email!: string;
  createdAt!: Date;
  role!: UserRole;
}
