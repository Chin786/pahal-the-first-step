import type { UserRole } from './auth.types';

export interface VolunteerProfile {
  userId: string;
  skills: string[];
  availabilityStatus: 'available' | 'busy' | 'offline';
  currentLocation?: { latitude: number; longitude: number };
  totalMissionsCompleted: number;
  rating: number;
  verifiedAt?: string;
}

export interface NGOProfile {
  userId: string;
  organizationName: string;
  registrationNumber: string;
  focusAreas: string[];
  resourceTypes: string[];
  coverageArea?: string;
  verifiedAt?: string;
  website?: string;
  contactEmail?: string;
  contactPhone?: string;
}

export interface AdminProfile {
  userId: string;
  department: string;
  jurisdiction: string;
  permissions: AdminPermission[];
}

export type AdminPermission =
  | 'manage_incidents'
  | 'manage_users'
  | 'manage_volunteers'
  | 'manage_ngos'
  | 'view_analytics'
  | 'system_config'
  | 'broadcast_alerts'
  | 'moderate_content';

export interface UserProfile {
  user: {
    id: string;
    email: string;
    phone?: string;
    fullName: string;
    avatarUrl?: string;
    role: UserRole;
    isVerified: boolean;
    createdAt: string;
  };
  volunteerProfile?: VolunteerProfile;
  ngoProfile?: NGOProfile;
  adminProfile?: AdminProfile;
}

export interface NotificationPreferences {
  emergencyAlerts: boolean;
  assignmentUpdates: boolean;
  systemAnnouncements: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsNotifications: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
}
