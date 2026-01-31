import { Middleware } from '@decorators/express';
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { UserRole } from '../../types';
import { logger } from '../../utils/Logger/logger';

/**
 * Middleware to authenticate and verify admin access
 * Use this middleware on routes that require admin privileges
 */
export class AdminAuthMiddleware implements Middleware {
  public use(request: Request, response: Response, next: NextFunction): void {
    const accessToken = request.headers.authorization;

    if (!accessToken || !accessToken.startsWith('Bearer ')) {
      response.status(401).json({
        data: null,
        message: 'Authentication failed. Access token not found.',
        status: 'ERROR',
      });
      return;
    }

    const token = accessToken.split(' ')[1];

    try {
      const decodedToken = jwt.verify(
        token,
        process.env.JWT_SECRET || '',
      ) as any;

      // Check if user has admin role
      if (decodedToken.role !== UserRole.ADMIN) {
        response.status(403).json({
          data: null,
          message: 'Access denied. Admin privileges required.',
          status: 'ERROR',
        });
        return;
      }

      request.user = decodedToken;
      next();
    } catch (error: any) {
      logger.error(`Admin auth error: ${error?.message}`);
      response.status(401).json({
        data: null,
        message: 'Authentication failed. Invalid or expired token.',
        status: 'ERROR',
      });
      return;
    }
  }
}
