import type { UserRole } from '@/types/auth.types';

export const ROLE_HOME_ROUTES: Record<UserRole, string> = {
  citizen:   '/(citizen)',
  volunteer: '/(volunteer)',
  ngo:       '/(ngo)',
  admin:     '/(admin)',
};

export const USER_ROLES: Array<{ id: UserRole; label: string; emoji: string; description: string }> = [
  { id: 'citizen',   label: 'Citizen',   emoji: '\uD83D\uDC64', description: 'Report emergencies, get help' },
  { id: 'volunteer', label: 'Volunteer', emoji: '\uD83E\uDD1D', description: 'Respond to local emergencies' },
  { id: 'ngo',       label: 'NGO',       emoji: '\uD83C\uDFE2', description: 'Coordinate relief efforts' },
  { id: 'admin',     label: 'Admin',     emoji: '\uD83D\uDEE1\uFE0F', description: 'Monitor and manage all incidents' },
];
