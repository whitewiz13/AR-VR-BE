import { Injectable } from '@decorators/di';
import { UserService } from './user.service';
import { Controller, Get, Next, Request, Response } from '@decorators/express';
import { AuthMiddleWare } from '../middleware/authenticate';

@Controller('/users')
@Injectable()
export class UserController {
  constructor(private userService: UserService) {}

  @Get('/')
  async handleFetchUser(@Request() req: any, @Response() res: any) {
    const userList = await this.userService.fetchUser('DUMMY');
    return res.status(200).json(userList);
  }
}
