import type { User } from '@deskworks/contracts';

/**
 * Where customers are kept. Routes and services only see this interface, so the
 * in-memory version below can be swapped for a database without touching them.
 */
export interface UserRepository {
  findAll(): Promise<User[]>;
  findById(id: string): Promise<User | undefined>;
}

const seedUsers: User[] = [
  { id: 'u_1', name: 'Ada Lovelace' },
  { id: 'u_2', name: 'Grace Hopper' },
];

export class InMemoryUserRepository implements UserRepository {
  private readonly users: User[];

  constructor(users: User[] = seedUsers) {
    this.users = [...users];
  }

  async findAll(): Promise<User[]> {
    return [...this.users];
  }

  async findById(id: string): Promise<User | undefined> {
    return this.users.find((user) => user.id === id);
  }
}
