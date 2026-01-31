import { Middleware } from '@decorators/express';
import { NextFunction, Request, Response } from 'express';
import passport from 'passport';
import jwt from 'jsonwebtoken';
import { logger } from '../../utils/Logger/logger';

export class AuthMiddleWare implements Middleware {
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
      request.user = decodedToken;
      next();
    } catch (error: any) {
      logger.error(error?.message);
      response.status(401).json({
        data: null,
        message: 'Authentication failed. Invalid access token.',
        status: 'ERROR',
      });
      return;
    }
  }
}

export class PassportMiddleWare implements Middleware {
  public use(req: Request, res: Response, next: NextFunction): void {
    passport.authenticate(
      'local',
      { session: false },
      (err: any, user: any, info: any) => {
        if (err || !user) {
          // If authentication fails, return a 401 Unauthorized status
          return res.status(401).json({
            data: null,
            message: info ? info.message : 'Authentication failed',
            status: 'ERROR',
          });
        }
        // If authentication succeeds, set the user on the request object and call next()
        req.user = user;
        return next();
      },
    )(req, res, next);
  }
}
