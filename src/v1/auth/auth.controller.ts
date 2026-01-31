import { Injectable } from '@decorators/di';
import { AuthService } from './auth.service';
import { Controller, Post, Request, Response } from '@decorators/express';
import { logger } from '../../utils/Logger/logger';

interface AdminLoginRequest {
  email: string;
  password: string;
}

@Controller('/auth')
@Injectable()
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('/admin/login')
  async handleAdminLogin(@Request() req: any, @Response() res: any) {
    try {
      const { email, password }: AdminLoginRequest = req.body;

      // Validate input
      if (!email || !password) {
        return res.status(400).json({
          data: null,
          message: 'Email and password are required',
          status: 'ERROR',
        });
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          data: null,
          message: 'Invalid email format',
          status: 'ERROR',
        });
      }

      const result = await this.authService.adminLogin(email, password);

      if (!result.success) {
        return res.status(401).json({
          data: null,
          message: result.message,
          status: 'ERROR',
        });
      }

      return res.status(200).json({
        data: result.data,
        message: result.message,
        status: 'SUCCESS',
      });
    } catch (error: any) {
      logger.error(`Admin login controller error: ${error.message}`);
      return res.status(500).json({
        data: null,
        message: 'Internal server error',
        status: 'ERROR',
      });
    }
  }
}
