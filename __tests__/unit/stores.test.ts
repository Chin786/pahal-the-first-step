/**
 * TC-UNIT — Store Unit Tests
 *
 * Unit tests for Zustand stores without any UI rendering
 */
import { useAuthStore }  from '../../src/store/auth.store';
import { useAdminStore } from '../../src/store/admin.store';

// Reset stores between tests
beforeEach(() => {
  useAuthStore.setState({
    user: null, tokens: null, isAuthenticated: false,
    isLoading: false, isInitialized: false, error: null,
  });
  useAdminStore.setState({
    emergencies: [], selectedId: null,
    filterStatus: null, filterSeverity: null,
    isLoading: false, lastRefreshed: null, notificationLog: [],
  });
});

// ─── Auth Store ──────────────────────────────────────────────────────────────
describe('AuthStore — unit tests', () => {
  const MOCK_USER = {
    id: 'u1', name: 'Test', role: 'citizen' as const,
    email: 'test@example.com', avatar: null, isVerified: true, createdAt: new Date().toISOString(),
  };
  const MOCK_TOKENS = {
    accessToken: 'acc_123', refreshToken: 'ref_456', expiresAt: Date.now() + 3600000,
  };

  test('login() sets isAuthenticated=true and populates user/tokens', () => {
    useAuthStore.getState().login(MOCK_USER, MOCK_TOKENS);
    const s = useAuthStore.getState();
    expect(s.isAuthenticated).toBe(true);
    expect(s.user?.id).toBe('u1');
    expect(s.tokens?.accessToken).toBe('acc_123');
    expect(s.error).toBeNull();
  });

  test('logout() clears user, tokens, isAuthenticated', () => {
    useAuthStore.getState().login(MOCK_USER, MOCK_TOKENS);
    useAuthStore.getState().logout();
    const s = useAuthStore.getState();
    expect(s.isAuthenticated).toBe(false);
    expect(s.user).toBeNull();
    expect(s.tokens).toBeNull();
  });

  test('setError() stores the error message', () => {
    useAuthStore.getState().setError('Invalid credentials');
    expect(useAuthStore.getState().error).toBe('Invalid credentials');
  });

  test('initialize() sets isInitialized=true', () => {
    useAuthStore.getState().initialize();
    expect(useAuthStore.getState().isInitialized).toBe(true);
  });

  test('getRole() returns null when not logged in', () => {
    expect(useAuthStore.getState().getRole()).toBeNull();
  });

  test('getRole() returns user role after login', () => {
    useAuthStore.getState().login(MOCK_USER, MOCK_TOKENS);
    expect(useAuthStore.getState().getRole()).toBe('citizen');
  });

  test('isRole() returns true for matching role', () => {
    useAuthStore.getState().login(MOCK_USER, MOCK_TOKENS);
    expect(useAuthStore.getState().isRole('citizen')).toBe(true);
    expect(useAuthStore.getState().isRole('admin')).toBe(false);
  });

  test('updateUser() merges partial updates', () => {
    useAuthStore.getState().login(MOCK_USER, MOCK_TOKENS);
    useAuthStore.getState().updateUser({ name: 'Updated Name' });
    expect(useAuthStore.getState().user?.name).toBe('Updated Name');
    expect(useAuthStore.getState().user?.id).toBe('u1'); // unchanged
  });
});

// ─── Admin Store ─────────────────────────────────────────────────────────────
describe('AdminStore — unit tests', () => {
  const MOCK_EM: any = {
    id: 'em_1', type: 'medical', severity: 'critical', status: 'pending',
    userId: 'u1', userName: 'Test', location: { lat: 28.6, lng: 77.2, address: 'Delhi' },
    description: 'Test', evidence: [], responders: [],
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    notificationSent: false,
  };

  test('setEmergencies() populates the list and sets lastRefreshed', () => {
    useAdminStore.getState().setEmergencies([MOCK_EM]);
    const s = useAdminStore.getState();
    expect(s.emergencies).toHaveLength(1);
    expect(s.lastRefreshed).not.toBeNull();
  });

  test('addEmergency() prepends to list', () => {
    useAdminStore.getState().setEmergencies([MOCK_EM]);
    const newEm = { ...MOCK_EM, id: 'em_2' };
    useAdminStore.getState().addEmergency(newEm);
    expect(useAdminStore.getState().emergencies[0].id).toBe('em_2');
  });

  test('updateEmergency() patches specific emergency', () => {
    useAdminStore.getState().setEmergencies([MOCK_EM]);
    useAdminStore.getState().updateEmergency('em_1', { status: 'resolved' });
    expect(useAdminStore.getState().emergencies[0].status).toBe('resolved');
  });

  test('selectEmergency() sets selectedId', () => {
    useAdminStore.getState().selectEmergency('em_1');
    expect(useAdminStore.getState().selectedId).toBe('em_1');
  });

  test('getSelected() returns the correct emergency', () => {
    useAdminStore.getState().setEmergencies([MOCK_EM]);
    useAdminStore.getState().selectEmergency('em_1');
    expect(useAdminStore.getState().getSelected()?.id).toBe('em_1');
  });

  test('getFiltered() filters by status', () => {
    const resolved = { ...MOCK_EM, id: 'em_2', status: 'resolved' };
    useAdminStore.getState().setEmergencies([MOCK_EM, resolved]);
    useAdminStore.getState().setFilterStatus('pending');
    const filtered = useAdminStore.getState().getFiltered();
    expect(filtered).toHaveLength(1);
    expect(filtered[0].status).toBe('pending');
  });

  test('logNotification() prepends to log', () => {
    useAdminStore.getState().logNotification({ id: 'n1', title: 'T', body: 'B', sentAt: new Date().toISOString() });
    expect(useAdminStore.getState().notificationLog).toHaveLength(1);
  });
});
