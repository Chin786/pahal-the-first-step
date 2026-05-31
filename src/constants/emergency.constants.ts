import type { EmergencyType, EmergencySeverity, EmergencyStatus } from '@/types/emergency.types';

export const EMERGENCY_TYPES: Record<EmergencyType, { label: string; icon: string; color: string }> = {
  medical: { label: 'Medical Emergency', icon: 'medkit-outline', color: '#E53E3E' },
  fire: { label: 'Fire', icon: 'flame-outline', color: '#DD6B20' },
  flood: { label: 'Flood', icon: 'water-outline', color: '#3182CE' },
  earthquake: { label: 'Earthquake', icon: 'earth-outline', color: '#744210' },
  accident: { label: 'Road Accident', icon: 'car-outline', color: '#D69E2E' },
  violence: { label: 'Violence / Threat', icon: 'warning-outline', color: '#E53E3E' },
  missing_person: { label: 'Missing Person', icon: 'person-remove-outline', color: '#553C9A' },
  infrastructure: { label: 'Infrastructure Failure', icon: 'construct-outline', color: '#2D3748' },
  other: { label: 'Other', icon: 'ellipsis-horizontal-outline', color: '#718096' },
};

export const EMERGENCY_SEVERITY: Record<EmergencySeverity, { label: string; color: string; bgColor: string }> = {
  critical: { label: 'Critical', color: '#E53E3E', bgColor: '#FED7D7' },
  high: { label: 'High', color: '#DD6B20', bgColor: '#FEEBC8' },
  medium: { label: 'Medium', color: '#D69E2E', bgColor: '#FEFCBF' },
  low: { label: 'Low', color: '#38A169', bgColor: '#C6F6D5' },
};

export const EMERGENCY_STATUS: Record<EmergencyStatus, { label: string; color: string }> = {
  pending: { label: 'Pending', color: '#D69E2E' },
  dispatched: { label: 'Dispatched', color: '#3182CE' },
  en_route: { label: 'En Route', color: '#805AD5' },
  on_site: { label: 'On Site', color: '#DD6B20' },
  resolved: { label: 'Resolved', color: '#38A169' },
  cancelled: { label: 'Cancelled', color: '#718096' },
  escalated: { label: 'Escalated', color: '#E53E3E' },
};

export const EMERGENCY_HELPLINES = [
  { name: 'Police', number: '100', icon: 'shield-outline' },
  { name: 'Ambulance', number: '108', icon: 'medkit-outline' },
  { name: 'Fire Brigade', number: '101', icon: 'flame-outline' },
  { name: 'Women Helpline', number: '181', icon: 'person-outline' },
  { name: 'Child Helpline', number: '1098', icon: 'happy-outline' },
  { name: 'Disaster Mgmt', number: '1070', icon: 'warning-outline' },
] as const;
