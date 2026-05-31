/**
 * PAHAL Mock Data — Extended with Moderation, Users, Analytics
 */
import type { User } from '@/types/auth.types';

// ─── Users ───────────────────────────────────────────────────────────────────
export const MOCK_USERS: Record<string, User & { phone: string; otp: string }> = {
  citizen1: {
    id: 'usr_citizen_001', phone: '+919876543210', otp: '123456',
    name: 'Rajesh Kumar', role: 'citizen', email: 'rajesh@example.com',
    avatar: null, isVerified: true, createdAt: '2024-01-15T08:00:00Z',
  },
  admin1: {
    id: 'usr_admin_001', phone: '+919999000001', otp: '000000',
    name: 'Admin Sharma', role: 'admin', email: 'admin@pahal.app',
    avatar: null, isVerified: true, createdAt: '2024-01-01T00:00:00Z',
  },
  volunteer1: {
    id: 'usr_volunteer_001', phone: '+919876500001', otp: '111111',
    name: 'Priya Volunteer', role: 'volunteer', email: 'priya@example.com',
    avatar: null, isVerified: true, createdAt: '2024-02-01T00:00:00Z',
  },
};

// ─── Extended User Registry for User Management ───────────────────────────────
export const MOCK_USER_LIST = [
  { id: 'usr_citizen_001', name: 'Rajesh Kumar',   phone: '+919876543210', role: 'citizen',   status: 'active',    isVerified: true,  reportCount: 2,  joinedAt: '2024-01-15T08:00:00Z', lastSeen: new Date(Date.now() - 5 * 60 * 1000).toISOString() },
  { id: 'usr_citizen_002', name: 'Anjali Singh',   phone: '+919876543211', role: 'citizen',   status: 'active',    isVerified: true,  reportCount: 1,  joinedAt: '2024-02-10T09:00:00Z', lastSeen: new Date(Date.now() - 20 * 60 * 1000).toISOString() },
  { id: 'usr_citizen_003', name: 'Mohan Das',      phone: '+919876543212', role: 'citizen',   status: 'suspended', isVerified: false, reportCount: 8,  joinedAt: '2024-03-05T10:00:00Z', lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
  { id: 'usr_citizen_004', name: 'Sunita Patel',   phone: '+919876543213', role: 'citizen',   status: 'active',    isVerified: true,  reportCount: 0,  joinedAt: '2024-04-01T11:00:00Z', lastSeen: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString() },
  { id: 'usr_citizen_005', name: 'Vikram Rao',     phone: '+919876543214', role: 'citizen',   status: 'flagged',   isVerified: true,  reportCount: 4,  joinedAt: '2024-04-20T12:00:00Z', lastSeen: new Date(Date.now() - 3 * 60 * 1000).toISOString() },
  { id: 'usr_volunteer_001', name: 'Priya Sharma', phone: '+919876500001', role: 'volunteer', status: 'active',    isVerified: true,  reportCount: 0,  joinedAt: '2024-02-01T00:00:00Z', lastSeen: new Date(Date.now() - 10 * 60 * 1000).toISOString() },
  { id: 'usr_volunteer_002', name: 'Amit Gupta',   phone: '+919876500002', role: 'volunteer', status: 'active',    isVerified: true,  reportCount: 0,  joinedAt: '2024-03-15T00:00:00Z', lastSeen: new Date(Date.now() - 25 * 60 * 1000).toISOString() },
  { id: 'usr_ngo_001',     name: 'Help India NGO', phone: '+919800000001', role: 'ngo',       status: 'active',    isVerified: true,  reportCount: 0,  joinedAt: '2024-01-20T00:00:00Z', lastSeen: new Date(Date.now() - 45 * 60 * 1000).toISOString() },
  { id: 'usr_admin_001',   name: 'Admin Sharma',   phone: '+919999000001', role: 'admin',     status: 'active',    isVerified: true,  reportCount: 0,  joinedAt: '2024-01-01T00:00:00Z', lastSeen: new Date(Date.now() - 1 * 60 * 1000).toISOString() },
];

// ─── Emergencies ─────────────────────────────────────────────────────────────
export const MOCK_EMERGENCIES = [
  {
    id: 'em_001', type: 'medical', severity: 'critical', status: 'active',
    userId: 'usr_citizen_001', userName: 'Rajesh Kumar',
    location: { lat: 28.6139, lng: 77.2090, address: 'Connaught Place, New Delhi' },
    description: 'Heart attack — unconscious person on street',
    evidence: [], responders: [],
    moderationStatus: 'pending', moderationNotes: '',
    createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(), notificationSent: false,
  },
  {
    id: 'em_002', type: 'fire', severity: 'high', status: 'dispatched',
    userId: 'usr_citizen_002', userName: 'Anjali Singh',
    location: { lat: 28.7041, lng: 77.1025, address: 'Rohini Sector 3, Delhi' },
    description: 'Building fire — 3rd floor smoke visible',
    evidence: [{ id: 'ev_001', type: 'photo', url: 'https://picsum.photos/seed/fire/400/300', uploadedAt: new Date().toISOString() }],
    responders: [{ id: 'usr_volunteer_001', name: 'Priya Sharma', eta: '8 min' }],
    moderationStatus: 'verified', moderationNotes: 'Confirmed by responding unit.',
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(), notificationSent: true,
  },
  {
    id: 'em_003', type: 'flood', severity: 'medium', status: 'resolved',
    userId: 'usr_citizen_003', userName: 'Mohan Das',
    location: { lat: 28.5355, lng: 77.3910, address: 'Noida Sector 62, UP' },
    description: 'Road waterlogging — vehicles stranded',
    evidence: [], responders: [],
    moderationStatus: 'verified', moderationNotes: '',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(), notificationSent: true,
  },
  {
    id: 'em_004', type: 'accident', severity: 'high', status: 'pending',
    userId: 'usr_citizen_004', userName: 'Sunita Patel',
    location: { lat: 28.6517, lng: 77.2219, address: 'India Gate, New Delhi' },
    description: 'Multi-vehicle collision on Ring Road — 3 injured',
    evidence: [{ id: 'ev_002', type: 'photo', url: 'https://picsum.photos/seed/accident/400/300', uploadedAt: new Date().toISOString() }],
    responders: [],
    moderationStatus: 'pending', moderationNotes: '',
    createdAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(), notificationSent: false,
  },
  {
    id: 'em_005', type: 'violence', severity: 'critical', status: 'active',
    userId: 'usr_citizen_005', userName: 'Vikram Rao',
    location: { lat: 28.6280, lng: 77.2190, address: 'Paharganj, New Delhi' },
    description: 'Altercation with weapons reported near market',
    evidence: [],
    responders: [{ id: 'usr_volunteer_002', name: 'Amit Gupta', eta: '5 min' }],
    moderationStatus: 'escalated', moderationNotes: 'Escalated to law enforcement.',
    createdAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(), notificationSent: true,
  },
  {
    id: 'em_006', type: 'missing', severity: 'medium', status: 'active',
    userId: 'usr_citizen_001', userName: 'Rajesh Kumar',
    location: { lat: 28.5921, lng: 77.0460, address: 'Dwarka Sector 10, Delhi' },
    description: 'Child missing since morning — 7 years old, red shirt',
    evidence: [],
    responders: [],
    moderationStatus: 'pending', moderationNotes: '',
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(), notificationSent: false,
  },
  {
    id: 'em_007', type: 'medical', severity: 'low', status: 'resolved',
    userId: 'usr_citizen_003', userName: 'Mohan Das',
    location: { lat: 28.6430, lng: 77.0830, address: 'Janakpuri, Delhi' },
    description: 'Minor injury from fall — ambulance requested',
    evidence: [],
    responders: [{ id: 'usr_volunteer_001', name: 'Priya Sharma', eta: 'Arrived' }],
    moderationStatus: 'rejected', moderationNotes: 'Duplicate report. Original em_001.',
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), notificationSent: true,
  },
];

// ─── Notifications ─────────────────────────────────────────────────────────────
export const MOCK_NOTIFICATIONS = [
  {
    id: 'notif_001', title: 'CRITICAL: Medical Emergency',
    body: 'Heart attack near Connaught Place. Immediate response needed.',
    emergencyId: 'em_001', sentTo: ['admin', 'volunteer'],
    sentAt: new Date(Date.now() - 4 * 60 * 1000).toISOString(), delivered: true,
  },
];

// ─── Analytics ────────────────────────────────────────────────────────────────
export const MOCK_ANALYTICS = {
  summary: {
    totalIncidents: 247,
    activeNow: 5,
    resolvedToday: 18,
    pendingModeration: 3,
    escalatedToday: 2,
    avgResponseTimeMins: 4.2,
    avgResolutionTimeMins: 38.5,
    slaBreachCount: 1,
    volunteersOnline: 8,
    citizensRegistered: 1842,
  },
  incidentsByType: [
    { type: 'medical',  count: 89,  pct: 36 },
    { type: 'accident', count: 54,  pct: 22 },
    { type: 'fire',     count: 41,  pct: 17 },
    { type: 'flood',    count: 28,  pct: 11 },
    { type: 'violence', count: 19,  pct: 8  },
    { type: 'missing',  count: 10,  pct: 4  },
    { type: 'other',    count: 6,   pct: 2  },
  ],
  incidentsBySeverity: [
    { severity: 'critical', count: 32 },
    { severity: 'high',     count: 78 },
    { severity: 'medium',   count: 93 },
    { severity: 'low',      count: 44 },
  ],
  last7DaysTrend: [
    { day: 'Mon', incidents: 28, resolved: 25 },
    { day: 'Tue', incidents: 34, resolved: 30 },
    { day: 'Wed', incidents: 22, resolved: 20 },
    { day: 'Thu', incidents: 41, resolved: 38 },
    { day: 'Fri', incidents: 38, resolved: 35 },
    { day: 'Sat', incidents: 19, resolved: 16 },
    { day: 'Sun', incidents: 15, resolved: 14 },
  ],
  responseTimeByType: [
    { type: 'medical',  avgMins: 3.2 },
    { type: 'fire',     avgMins: 5.8 },
    { type: 'accident', avgMins: 4.1 },
    { type: 'violence', avgMins: 3.9 },
    { type: 'flood',    avgMins: 8.2 },
    { type: 'missing',  avgMins: 12.5 },
  ],
};

// ─── Operational Alerts ───────────────────────────────────────────────────────
export const MOCK_OPERATIONAL_ALERTS = [
  { id: 'alert_001', level: 'critical', title: 'SLA Breach — em_001', body: 'Medical emergency unattended for 6+ minutes. Immediate action required.', createdAt: new Date(Date.now() - 1 * 60 * 1000).toISOString(), acknowledged: false },
  { id: 'alert_002', level: 'warning',  title: 'High Incident Volume', body: '5 active incidents simultaneously. Consider surge protocol.', createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(), acknowledged: false },
  { id: 'alert_003', level: 'info',     title: 'Volunteer Offline',    body: '2 on-duty volunteers went offline in the last 30 minutes.', createdAt: new Date(Date.now() - 22 * 60 * 1000).toISOString(), acknowledged: true },
];

// ─── Stats (used by old feed) ─────────────────────────────────────────────────
export const MOCK_STATS = {
  totalEmergencies: 247,
  activeNow: 5,
  resolvedToday: 18,
  avgResponseTime: '4.2 min',
  volunteersOnline: 8,
};

// ─── Emergency Types ─────────────────────────────────────────────────────────
export const EMERGENCY_TYPES = [
  { id: 'medical',   label: 'Medical',   emoji: '🏥', color: '#EF4444' },
  { id: 'fire',      label: 'Fire',      emoji: '🔥', color: '#F97316' },
  { id: 'flood',     label: 'Flood',     emoji: '🌊', color: '#0EA5E9' },
  { id: 'accident',  label: 'Accident',  emoji: '🚗', color: '#8B5CF6' },
  { id: 'violence',  label: 'Violence',  emoji: '⚠️',  color: '#DC2626' },
  { id: 'disaster',  label: 'Disaster',  emoji: '🌪️', color: '#78350F' },
  { id: 'missing',   label: 'Missing',   emoji: '👤', color: '#7C3AED' },
  { id: 'other',     label: 'Other',     emoji: '🚨', color: '#64748B' },
];
