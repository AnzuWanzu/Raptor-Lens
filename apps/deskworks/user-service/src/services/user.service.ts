import type { User } from '@deskworks/contracts';
import type { UserRepository } from '../repositories/user.repository';

/** Business rules for customers. Thin for now: the shop has no sign-up yet. */
export class UserService {
  constructor(private readonly users: UserRepository) {}

  listUsers(): Promise<User[]> {
    return this.users.findAll();
  }

  getUser(id: string): Promise<User | undefined> {
    return this.users.findById(id);
  }
}
