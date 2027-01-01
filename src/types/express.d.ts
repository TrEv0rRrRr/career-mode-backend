import { UserRole } from '@prisma/client';

declare global {
  namespace Express {
    export interface User {
      userId: number;
      email: string;
      role: UserRole;
    }
  }
}
