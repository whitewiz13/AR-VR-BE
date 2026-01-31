import { Injectable } from '@decorators/di';
import { User } from './user.entity';

@Injectable()
export class UserService {
  async fetchUser(userId: string) {
    return await User.findAll();
  }
}
