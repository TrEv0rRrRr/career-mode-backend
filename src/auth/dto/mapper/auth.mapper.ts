import { User } from '@prisma/client';
import { AuthResponse } from '../response/auth-response.dto.ts';

export class AuthMapper {
  static toResponse(user: User): AuthResponse {
    return {
      email: user.email,
      createdAt: user.createdAt,
      role: user.role,
    };
  }
}
