/**
 * PAHAL Mock API Layer — Extended with Moderation, User Management, Analytics
 */
import {
  MOCK_USERS,
  MOCK_EMERGENCIES,
  MOCK_NOTIFICATIONS,
  MOCK_USER_LIST,
  MOCK_ANALYTICS,
  MOCK_OPERATIONAL_ALERTS,
} from './mockData';

let emergencies     = [...MOCK_EMERGENCIES] as any[];
let notifications   = [...MOCK_NOTIFICATIONS] as any[];
let users           = [...MOCK_USER_LIST] as any[];
let operationalAlerts = [...MOCK_OPERATIONAL_ALERTS] as any[];

// ─── Config ───────────────────────────────────────────────────────────────────
export const MockConfig = {
  latency: { min: 200, max: 600 },
  failureRate: 0,
  forcedLatencyMs: null as number | null,
};

function randomLatency(): number {
  if (MockConfig.forcedLatencyMs !== null) return MockConfig.forcedLatencyMs;
  const { min, max } = MockConfig.latency;
  return Math.floor(Math.random() * (max - min)) + min;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function mockRequest<T>(
  handler: () => T,
  latencyOverride?: number,
): Promise<{ data: T; latencyMs: number }> {
  const ms = latencyOverride ?? randomLatency();
  await delay(ms);
  if (Math.random() < MockConfig.failureRate) throw new Error('MOCK_NETWORK_ERROR: Simulated failure');
  return { data: handler(), latencyMs: ms };
}

// ─── Auth API ─────────────────────────────────────────────────────────────────
export const MockAuthAPI = {
  sendOTP: async (phone: string) => {
    const start = Date.now();
    await mockRequest(() => {
      const user = Object.values(MOCK_USERS).find((u) => u.phone === phone);
      if (!user) throw new Error('USER_NOT_FOUND');
      return { success: true, phone };
    });
    return { latencyMs: Date.now() - start };
  },

  verifyOTP: async (phone: string, otp: string) => {
    const start = Date.now();
    const result = await mockRequest(() => {
      const user = Object.values(MOCK_USERS).find((u) => u.phone === phone);
      if (!user) throw new Error('USER_NOT_FOUND');
      if (user.otp !== otp) throw new Error('INVALID_OTP');
      const { otp: _, phone: __, ...safeUser } = user;
      return {
        user: safeUser,
        tokens: {
          accessToken:  `mock_access_${user.id}_${Date.now()}`,
          refreshToken: `mock_refresh_${user.id}_${Date.now()}`,
          expiresAt:    Date.now() + 24 * 60 * 60 * 1000,
        },
      };
    });
    return { ...result, latencyMs: Date.now() - start };
  },
};

// ─── Emergency API ────────────────────────────────────────────────────────────
export const MockEmergencyAPI = {
  createSOS: async (payload: {
    userId: string; type: string;
    location: { lat: number; lng: number; address: string };
    description?: string;
  }) => {
    const start = Date.now();
    const result = await mockRequest(() => {
      const emergency = {
        id: `em_${Date.now()}`, type: payload.type, severity: 'critical', status: 'pending',
        userId: payload.userId, userName: 'You', location: payload.location,
        description: payload.description ?? '', evidence: [], responders: [],
        moderationStatus: 'pending', moderationNotes: '',
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), notificationSent: false,
      };
      emergencies = [emergency, ...emergencies];
      return emergency;
    });
    return { ...result, latencyMs: Date.now() - start };
  },

  getEmergencies: async (filters?: { status?: string; severity?: string; moderationStatus?: string }) => {
    const start = Date.now();
    const result = await mockRequest(() => {
      let list = [...emergencies];
      if (filters?.status)           list = list.filter((e) => e.status === filters.status);
      if (filters?.severity)         list = list.filter((e) => e.severity === filters.severity);
      if (filters?.moderationStatus) list = list.filter((e) => e.moderationStatus === filters.moderationStatus);
      return list;
    });
    return { ...result, latencyMs: Date.now() - start };
  },

  getEmergencyById: async (id: string) => {
    const start = Date.now();
    const result = await mockRequest(() => {
      const em = emergencies.find((e) => e.id === id);
      if (!em) throw new Error('EMERGENCY_NOT_FOUND');
      return em;
    });
    return { ...result, latencyMs: Date.now() - start };
  },

  updateStatus: async (id: string, status: string, responderId?: string) => {
    const start = Date.now();
    const result = await mockRequest(() => {
      const idx = emergencies.findIndex((e) => e.id === id);
      if (idx === -1) throw new Error('EMERGENCY_NOT_FOUND');
      emergencies[idx] = { ...emergencies[idx], status, updatedAt: new Date().toISOString() };
      if (responderId) {
        emergencies[idx].responders = [
          ...emergencies[idx].responders,
          { id: responderId, name: 'Responder', eta: '6 min' },
        ];
      }
      return emergencies[idx];
    });
    return { ...result, latencyMs: Date.now() - start };
  },

  uploadEvidence: async (emergencyId: string, evidence: { type: string; uri: string }) => {
    const start = Date.now();
    const result = await mockRequest(() => {
      const idx = emergencies.findIndex((e) => e.id === emergencyId);
      if (idx === -1) throw new Error('EMERGENCY_NOT_FOUND');
      const ev = { id: `ev_${Date.now()}`, ...evidence, url: evidence.uri, uploadedAt: new Date().toISOString() };
      emergencies[idx].evidence = [...emergencies[idx].evidence, ev];
      return ev;
    }, 800 + randomLatency());
    return { ...result, latencyMs: Date.now() - start };
  },

  __reset: () => { emergencies = [...MOCK_EMERGENCIES]; },
};

// ─── Moderation API ───────────────────────────────────────────────────────────
export const MockModerationAPI = {
  /** Get pending moderation queue */
  getModerationQueue: async () => {
    const start = Date.now();
    const result = await mockRequest(() =>
      emergencies.filter((e) => e.moderationStatus === 'pending' || e.moderationStatus === 'escalated')
        .sort((a, b) => {
          const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
          return (severityOrder[a.severity as keyof typeof severityOrder] ?? 3)
               - (severityOrder[b.severity as keyof typeof severityOrder] ?? 3);
        }),
    );
    return { ...result, latencyMs: Date.now() - start };
  },

  /** Verify an incident */
  verifyIncident: async (id: string, notes: string) => {
    const start = Date.now();
    const result = await mockRequest(() => {
      const idx = emergencies.findIndex((e) => e.id === id);
      if (idx === -1) throw new Error('EMERGENCY_NOT_FOUND');
      emergencies[idx] = {
        ...emergencies[idx],
        moderationStatus: 'verified',
        moderationNotes: notes,
        status: emergencies[idx].status === 'pending' ? 'active' : emergencies[idx].status,
        updatedAt: new Date().toISOString(),
      };
      return emergencies[idx];
    });
    return { ...result, latencyMs: Date.now() - start };
  },

  /** Reject/dismiss an incident */
  rejectIncident: async (id: string, reason: string) => {
    const start = Date.now();
    const result = await mockRequest(() => {
      const idx = emergencies.findIndex((e) => e.id === id);
      if (idx === -1) throw new Error('EMERGENCY_NOT_FOUND');
      emergencies[idx] = {
        ...emergencies[idx],
        moderationStatus: 'rejected',
        moderationNotes: reason,
        status: 'resolved',
        updatedAt: new Date().toISOString(),
      };
      return emergencies[idx];
    });
    return { ...result, latencyMs: Date.now() - start };
  },

  /** Escalate an incident */
  escalateIncident: async (id: string, notes: string, escalateTo: string) => {
    const start = Date.now();
    const result = await mockRequest(() => {
      const idx = emergencies.findIndex((e) => e.id === id);
      if (idx === -1) throw new Error('EMERGENCY_NOT_FOUND');
      emergencies[idx] = {
        ...emergencies[idx],
        moderationStatus: 'escalated',
        moderationNotes: `ESCALATED to ${escalateTo}: ${notes}`,
        severity: 'critical',
        updatedAt: new Date().toISOString(),
      };
      return emergencies[idx];
    });
    return { ...result, latencyMs: Date.now() - start };
  },

  /** Change severity */
  updateSeverity: async (id: string, severity: string) => {
    const start = Date.now();
    const result = await mockRequest(() => {
      const idx = emergencies.findIndex((e) => e.id === id);
      if (idx === -1) throw new Error('EMERGENCY_NOT_FOUND');
      emergencies[idx] = { ...emergencies[idx], severity, updatedAt: new Date().toISOString() };
      return emergencies[idx];
    });
    return { ...result, latencyMs: Date.now() - start };
  },
};

// ─── User Management API ──────────────────────────────────────────────────────
export const MockUserAPI = {
  getUsers: async (filters?: { role?: string; status?: string; search?: string }) => {
    const start = Date.now();
    const result = await mockRequest(() => {
      let list = [...users];
      if (filters?.role)   list = list.filter((u) => u.role === filters.role);
      if (filters?.status) list = list.filter((u) => u.status === filters.status);
      if (filters?.search) {
        const q = filters.search.toLowerCase();
        list = list.filter((u) => u.name.toLowerCase().includes(q) || u.phone.includes(q));
      }
      return list;
    });
    return { ...result, latencyMs: Date.now() - start };
  },

  suspendUser: async (userId: string, reason: string) => {
    const start = Date.now();
    const result = await mockRequest(() => {
      const idx = users.findIndex((u) => u.id === userId);
      if (idx === -1) throw new Error('USER_NOT_FOUND');
      users[idx] = { ...users[idx], status: 'suspended', suspendReason: reason };
      return users[idx];
    });
    return { ...result, latencyMs: Date.now() - start };
  },

  unsuspendUser: async (userId: string) => {
    const start = Date.now();
    const result = await mockRequest(() => {
      const idx = users.findIndex((u) => u.id === userId);
      if (idx === -1) throw new Error('USER_NOT_FOUND');
      users[idx] = { ...users[idx], status: 'active', suspendReason: undefined };
      return users[idx];
    });
    return { ...result, latencyMs: Date.now() - start };
  },

  flagUser: async (userId: string, reason: string) => {
    const start = Date.now();
    const result = await mockRequest(() => {
      const idx = users.findIndex((u) => u.id === userId);
      if (idx === -1) throw new Error('USER_NOT_FOUND');
      users[idx] = { ...users[idx], status: 'flagged', flagReason: reason };
      return users[idx];
    });
    return { ...result, latencyMs: Date.now() - start };
  },

  verifyUser: async (userId: string) => {
    const start = Date.now();
    const result = await mockRequest(() => {
      const idx = users.findIndex((u) => u.id === userId);
      if (idx === -1) throw new Error('USER_NOT_FOUND');
      users[idx] = { ...users[idx], isVerified: true };
      return users[idx];
    });
    return { ...result, latencyMs: Date.now() - start };
  },
};

// ─── Analytics API ────────────────────────────────────────────────────────────
export const MockAnalyticsAPI = {
  getSummary: async () => {
    const start = Date.now();
    const result = await mockRequest(() => ({
      ...MOCK_ANALYTICS.summary,
      activeNow: emergencies.filter((e) => e.status === 'active').length,
      pendingModeration: emergencies.filter((e) => e.moderationStatus === 'pending').length,
    }));
    return { ...result, latencyMs: Date.now() - start };
  },

  getIncidentsByType:     async () => { const r = await mockRequest(() => MOCK_ANALYTICS.incidentsByType);     return r; },
  getIncidentsBySeverity: async () => { const r = await mockRequest(() => MOCK_ANALYTICS.incidentsBySeverity); return r; },
  getLast7DaysTrend:      async () => { const r = await mockRequest(() => MOCK_ANALYTICS.last7DaysTrend);      return r; },
  getResponseTimeByType:  async () => { const r = await mockRequest(() => MOCK_ANALYTICS.responseTimeByType);  return r; },
};

// ─── Operational Alerts API ───────────────────────────────────────────────────
export const MockAlertsAPI = {
  getAlerts: async () => {
    const start = Date.now();
    const result = await mockRequest(() => [...operationalAlerts]);
    return { ...result, latencyMs: Date.now() - start };
  },

  acknowledgeAlert: async (alertId: string) => {
    const start = Date.now();
    const result = await mockRequest(() => {
      const idx = operationalAlerts.findIndex((a) => a.id === alertId);
      if (idx !== -1) operationalAlerts[idx] = { ...operationalAlerts[idx], acknowledged: true };
      return operationalAlerts[idx];
    });
    return { ...result, latencyMs: Date.now() - start };
  },
};

// ─── Notification API ─────────────────────────────────────────────────────────
export const MockNotificationAPI = {
  sendToAdmins: async (emergencyId: string, title: string, body: string) => {
    const start = Date.now();
    const result = await mockRequest(() => {
      const notif = {
        id: `notif_${Date.now()}`, title, body, emergencyId,
        sentTo: ['admin'], sentAt: new Date().toISOString(), delivered: true,
      };
      notifications = [notif, ...notifications];
      const idx = emergencies.findIndex((e) => e.id === emergencyId);
      if (idx !== -1) emergencies[idx].notificationSent = true;
      return notif;
    });
    return { ...result, latencyMs: Date.now() - start };
  },

  broadcastToAll: async (title: string, body: string, roles: string[]) => {
    const start = Date.now();
    const result = await mockRequest(() => ({
      id: `notif_${Date.now()}`, title, body, sentTo: roles,
      sentAt: new Date().toISOString(), delivered: true,
    }));
    return { ...result, latencyMs: Date.now() - start };
  },

  getNotifications: async () => {
    const start = Date.now();
    const result = await mockRequest(() => [...notifications]);
    return { ...result, latencyMs: Date.now() - start };
  },
};

// ─── Diagnostics API ─────────────────────────────────────────────────────────
export const MockDiagnosticsAPI = {
  ping: async () => {
    const start = Date.now();
    await delay(randomLatency());
    return { ok: true, latencyMs: Date.now() - start };
  },

  getSystemHealth: async () => {
    const start = Date.now();
    const result = await mockRequest(() => ({
      api:           { status: 'ok', latencyMs: randomLatency() },
      database:      { status: 'ok', latencyMs: randomLatency() },
      notifications: { status: 'ok', latencyMs: randomLatency() },
      storage:       { status: 'ok', latencyMs: randomLatency() },
      websocket:     { status: 'ok', latencyMs: randomLatency() },
    }));
    return { ...result, latencyMs: Date.now() - start };
  },
};
