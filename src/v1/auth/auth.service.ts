import { Injectable } from '@decorators/di';
import { User } from '../user/user.entity';
import { UserRole } from '../../types';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { logger } from '../../utils/Logger/logger';

interface LoginResponse {
  user: {
    id: string;
    email: string;
    fullName: string;
    role: UserRole;
  };
  accessToken: string;
}

interface LoginResult {
  success: boolean;
  data?: LoginResponse;
  message: string;
}

@Injectable()
export class AuthService {
  private readonly JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key';
  private readonly JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

  async adminLogin(email: string, password: string): Promise<LoginResult> {
    try {
      // Find user by email
      const user = await User.findOne({ where: { email } });

      if (!user) {
        return {
          success: false,
          message: 'Invalid email or password',
        };
      }

      // Check if user is an admin
      if (user.role !== UserRole.ADMIN) {
        return {
          success: false,
          message: 'Access denied. Admin privileges required.',
        };
      }

      // Check if user has a password (for email-based accounts)
      if (!user.password) {
        return {
          success: false,
          message: 'Invalid login method for this account',
        };
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        return {
          success: false,
          message: 'Invalid email or password',
        };
      }

      // Check if user is verified
      if (!user.isVerified) {
        return {
          success: false,
          message: 'Account not verified. Please verify your email.',
        };
      }

      // Generate JWT token
      const accessToken = this.generateToken(user);

      return {
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            role: user.role,
          },
          accessToken,
        },
        message: 'Login successful',
      };
    } catch (error: any) {
      logger.error(`Admin login error: ${error.message}`);
      throw error;
    }
  }

  private generateToken(user: User): string {
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    return jwt.sign(payload, this.JWT_SECRET, {
      expiresIn: this.JWT_EXPIRES_IN,
    });
  }

  async validateToken(token: string): Promise<any> {
    try {
      return jwt.verify(token, this.JWT_SECRET);
    } catch {
      return null;
    }
  }
}
