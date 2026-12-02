import { Role } from './role.enum';

export interface SeedUser {
  username: string;
  password: string;
  role: Role;
}

export const SEED_USERS: readonly SeedUser[] = [
  { username: 'admin@prueba.local', password: 'Admin123!', role: Role.Admin },
  { username: 'manager@prueba.local', password: 'Manager123!', role: Role.Manager },
];
