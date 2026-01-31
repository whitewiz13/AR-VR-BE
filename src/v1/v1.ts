import express from 'express';
import { attachControllers } from '@decorators/express';
import { UserController } from './user/user.controller';
import { AuthController } from './auth/auth.controller';

class API_V1 {
  getAllRoutes() {
    const allRouters = express.Router();
    attachControllers(allRouters, [
      UserController,
      AuthController,
    ]);
    return allRouters;
  }
}

export default API_V1;
