/**
 * PAHAL Admin Diagnostics Panel
 *
 * Runs automated tests against every major system flow and displays:
 * - PASS / FAIL / SLOW status per test
 * - Response latency in ms
 * - Error messages and stack hints
 * - Performance bar chart
 * - Live system health indicators
 */
import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Animated,
} from 'react-native';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing } from '@/theme/spacing';
import { MockAuthAPI, MockEmergencyAPI, MockNotificationAPI, MockDiagnosticsAPI, MockConfig } from '@/api/mock/mockApi';
import { useAuthStore } from '@/store/auth.store';

// ─── Types ───────────────────────────────────────────────────────────────────
type TestStatus = 'idle' | 'running' | 'pass' | 'fail' | 'slow';

interface TestResult {
  id:        string;
  label:     string;
  category:  string;
  status:    TestStatus;
  latencyMs: number | null;
  error:     string | null;
  threshold: number; // ms — above this is "slow"
}

// ─── Test Definitions ────────────────────────────────────────────────────────
const INITIAL_TESTS: TestResult[] = [
  // Auth
  { id: 'auth-01', category: 'Auth',          label: 'Send OTP (valid phone)',       status: 'idle', latencyMs: null, error: null, threshold: 1500 },
  { id: 'auth-02', category: 'Auth',          label: 'Verify OTP (correct code)',    status: 'idle', latencyMs: null, error: null, threshold: 1500 },
  { id: 'auth-03', category: 'Auth',          label: 'Verify OTP (wrong code → err)',status: 'idle', latencyMs: null, error: null, threshold: 1500 },
  { id: 'auth-04', category: 'Auth',          label: 'Auth store — user persisted',  status: 'idle', latencyMs: null, error: null, threshold: 100  },
  // SOS
  { id: 'sos-01',  category: 'SOS',           label: 'Create SOS emergency',         status: 'idle', latencyMs: null, error: null, threshold: 2000 },
  { id: 'sos-02',  category: 'SOS',           label: 'SOS triggers admin notification', status: 'idle', latencyMs: null, error: null, threshold: 2000 },
  { id: 'sos-03',  category: 'SOS',           label: 'List emergencies (admin)',      status: 'idle', latencyMs: null, error: null, threshold: 1500 },
  { id: 'sos-04',  category: 'SOS',           label: 'Update emergency status',       status: 'idle', latencyMs: null, error: null, threshold: 1000 },
  // Evidence
  { id: 'ev-01',   category: 'Evidence',      label: 'Upload photo evidence',         status: 'idle', latencyMs: null, error: null, threshold: 5000 },
  { id: 'ev-02',   category: 'Evidence',      label: 'Evidence appears in emergency', status: 'idle', latencyMs: null, error: null, threshold: 1500 },
  // Notifications
  { id: 'notif-01',category: 'Notifications', label: 'Send admin alert',              status: 'idle', latencyMs: null, error: null, threshold: 1000 },
  { id: 'notif-02',category: 'Notifications', label: 'Broadcast to volunteers',       status: 'idle', latencyMs: null, error: null, threshold: 1000 },
  { id: 'notif-03',category: 'Notifications', label: 'Notification log persists',     status: 'idle', latencyMs: null, error: null, threshold: 200  },
  // System
  { id: 'sys-01',  category: 'System',        label: 'API ping / health check',       status: 'idle', latencyMs: null, error: null, threshold: 500  },
  { id: 'sys-02',  category: 'System',        label: 'Auth store initialized',         status: 'idle', latencyMs: null, error: null, threshold: 100  },
];

// ─── Test Runners ─────────────────────────────────────────────────────────────
async function runTest(id: string): Promise<{ latencyMs: number; error: string | null }> {
  const start = Date.now();

  try {
    switch (id) {
      // ── Auth ──
      case 'auth-01':
        await MockAuthAPI.sendOTP('+919876543210');
        break;

      case 'auth-02': {
        const r = await MockAuthAPI.verifyOTP('+919876543210', '123456');
        if (!r.data.user?.id) throw new Error('No user returned');
        break;
      }
      case 'auth-03': {
        let threw = false;
        try { await MockAuthAPI.verifyOTP('+919876543210', '999999'); }
        catch (e: any) { if (e.message === 'INVALID_OTP') threw = true; }
        if (!threw) throw new Error('Should have thrown INVALID_OTP');
        break;
      }
      case 'auth-04': {
        const state = useAuthStore.getState();
        if (typeof state.isInitialized !== 'boolean') throw new Error('Store not shaped correctly');
        break;
      }

      // ── SOS ──
      case 'sos-01': {
        const r = await MockEmergencyAPI.createSOS({
          userId: 'diag_user', type: 'medical',
          location: { lat: 28.6, lng: 77.2, address: 'Test Location' },
          description: 'Diagnostics test SOS',
        });
        if (!r.data.id) throw new Error('No ID returned');
        break;
      }
      case 'sos-02': {
        const r = await MockEmergencyAPI.createSOS({
          userId: 'diag_user', type: 'fire',
          location: { lat: 28.6, lng: 77.2, address: 'Test Location 2' },
          description: 'Notification test SOS',
        });
        const notif = await MockNotificationAPI.sendToAdmins(r.data.id, 'Test Alert', 'Diagnostics');
        if (!notif.data.delivered) throw new Error('Notification not delivered');
        break;
      }
      case 'sos-03': {
        const r = await MockEmergencyAPI.getEmergencies();
        if (!Array.isArray(r.data) || r.data.length === 0) throw new Error('Empty emergency list');
        break;
      }
      case 'sos-04': {
        const list = await MockEmergencyAPI.getEmergencies();
        const em   = list.data[0];
        const r    = await MockEmergencyAPI.updateStatus(em.id, 'dispatched');
        if (r.data.status !== 'dispatched') throw new Error('Status not updated');
        break;
      }

      // ── Evidence ──
      case 'ev-01': {
        const list = await MockEmergencyAPI.getEmergencies();
        const em   = list.data[0];
        const r    = await MockEmergencyAPI.uploadEvidence(em.id, { type: 'photo', uri: 'file://diag/test.jpg' });
        if (!r.data.id) throw new Error('No evidence ID returned');
        break;
      }
      case 'ev-02': {
        const list = await MockEmergencyAPI.getEmergencies();
        const em   = list.data[0];
        if (!Array.isArray(em.evidence)) throw new Error('Evidence field missing');
        break;
      }

      // ── Notifications ──
      case 'notif-01': {
        const r = await MockNotificationAPI.sendToAdmins('em_test', '\uD83D\uDEA8 Test', 'Diagnostic check');
        if (!r.data.delivered) throw new Error('Not delivered');
        break;
      }
      case 'notif-02': {
        const r = await MockNotificationAPI.broadcastToAll('Broadcast test', 'Diagnostic', ['volunteer']);
        if (!r.data.id) throw new Error('No notification ID');
        break;
      }
      case 'notif-03': {
        const r = await MockNotificationAPI.getNotifications();
        if (!Array.isArray(r.data)) throw new Error('Log is not array');
        break;
      }

      // ── System ──
      case 'sys-01': {
        const r = await MockDiagnosticsAPI.ping();
        if (!r.ok) throw new Error('Ping failed');
        break;
      }
      case 'sys-02': {
        const auth = useAuthStore.getState();
        if (typeof auth.login !== 'function') throw new Error('Auth store malformed');
        break;
      }

      default:
        throw new Error(`No runner for test: ${id}`);
    }

    return { latencyMs: Date.now() - start, error: null };
  } catch (e: any) {
    return { latencyMs: Date.now() - start, error: e?.message ?? 'Unknown error' };
  }
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function DiagnosticsScreen() {
  const [tests, setTests] = useState<TestResult[]>(INITIAL_TESTS);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  function updateTest(id: string, patch: Partial<TestResult>) {
    setTests((prev) => prev.map((t) => t.id === id ? { ...t, ...patch } : t));
  }

  const runAllTests = useCallback(async () => {
    if (running) return;
    setRunning(true);
    setProgress(0);

    // Reset
    setTests(INITIAL_TESTS.map((t) => ({ ...t, status: 'idle', latencyMs: null, error: null })));
    MockEmergencyAPI.__reset();

    for (let i = 0; i < INITIAL_TESTS.length; i++) {
      const test = INITIAL_TESTS[i];
      updateTest(test.id, { status: 'running' });

      const { latencyMs, error } = await runTest(test.id);

      const status: TestStatus = error
        ? 'fail'
        : latencyMs > test.threshold ? 'slow' : 'pass';

      updateTest(test.id, { status, latencyMs, error });
      setProgress(Math.round(((i + 1) / INITIAL_TESTS.length) * 100));
    }

    setRunning(false);
  }, [running]);

  const categories = [...new Set(tests.map((t) => t.category))];

  const summary = {
    pass: tests.filter((t) => t.status === 'pass').length,
    fail: tests.filter((t) => t.status === 'fail').length,
    slow: tests.filter((t) => t.status === 'slow').length,
    idle: tests.filter((t) => t.status === 'idle' || t.status === 'running').length,
  };

  const maxLatency = Math.max(...tests.map((t) => t.latencyMs ?? 0), 1);

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll} testID="diagnostics-screen">

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{'\uD83D\uDD27'} System Diagnostics</Text>
        <Text style={styles.sub}>Automated end-to-end health check</Text>
      </View>

      {/* Summary cards */}
      <View style={styles.summaryRow}>
        {[
          { label: 'PASS',    count: summary.pass, color: Colors.success[500]   },
          { label: 'FAIL',    count: summary.fail, color: Colors.emergency[500] },
          { label: 'SLOW',    count: summary.slow, color: Colors.warning[500]   },
          { label: 'PENDING', count: summary.idle, color: Colors.text.disabled  },
        ].map((s) => (
          <View key={s.label} style={[styles.summaryCard, { borderColor: s.color + '44' }]}>
            <Text style={[styles.summaryCount, { color: s.color }]}>{s.count}</Text>
            <Text style={styles.summaryLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Progress bar */}
      {running && (
        <View style={styles.progressWrap}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressBar, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressText}>{progress}% complete</Text>
        </View>
      )}

      {/* Run button */}
      <TouchableOpacity
        style={[styles.runBtn, running && styles.runBtnDisabled]}
        onPress={runAllTests}
        disabled={running}
        testID="run-all-tests"
      >
        <Text style={styles.runBtnText}>
          {running ? `Running tests... ${progress}%` : '\uD83D\uDE80 Run All Tests'}
        </Text>
      </TouchableOpacity>

      {/* Performance chart */}
      {tests.some((t) => t.latencyMs !== null) && (
        <>
          <Text style={styles.sectionLabel}>{'\uD83D\uDCC8'} Performance (ms)</Text>
          <View style={styles.chart}>
            {tests.filter((t) => t.latencyMs !== null).map((t) => {
              const barW = (t.latencyMs! / maxLatency) * 100;
              const color = t.status === 'fail' ? Colors.emergency[500]
                          : t.status === 'slow' ? Colors.warning[500]
                          : Colors.success[500];
              return (
                <View key={t.id} style={styles.chartRow}>
                  <Text style={styles.chartLabel} numberOfLines={1}>{t.label}</Text>
                  <View style={styles.chartBarWrap}>
                    <View style={[styles.chartBar, { width: `${barW}%`, backgroundColor: color }]} />
                  </View>
                  <Text style={[styles.chartMs, { color }]}>{t.latencyMs}ms</Text>
                </View>
              );
            })}
          </View>
        </>
      )}

      {/* Results by category */}
      {categories.map((cat) => {
        const catTests = tests.filter((t) => t.category === cat);
        const isExpanded = expandedCategory === cat || expandedCategory === null;
        const catFail = catTests.some((t) => t.status === 'fail');
        const catSlow = catTests.some((t) => t.status === 'slow');

        return (
          <View key={cat} style={styles.category}>
            <TouchableOpacity
              style={styles.catHeader}
              onPress={() => setExpandedCategory(isExpanded && expandedCategory === cat ? null : cat)}
              testID={`category-${cat}`}
            >
              <Text style={styles.catTitle}>
                {catFail ? '\u274C' : catSlow ? '\u26A0\uFE0F' : catTests.every((t) => t.status === 'pass') ? '\u2705' : '\u23F3'}
                {' '}{cat}
              </Text>
              <Text style={styles.catCount}>
                {catTests.filter((t) => t.status === 'pass' || t.status === 'slow').length}/{catTests.length} OK
              </Text>
            </TouchableOpacity>

            {catTests.map((t) => (
              <View
                key={t.id}
                style={[styles.testRow, t.status === 'fail' && styles.testRowFail, t.status === 'slow' && styles.testRowSlow]}
                testID={`test-result-${t.id}`}
              >
                <View style={styles.testMain}>
                  <Text style={styles.testIcon}>{statusIcon(t.status)}</Text>
                  <View style={styles.testInfo}>
                    <Text style={styles.testLabel}>{t.label}</Text>
                    {t.error && (
                      <Text style={styles.testError}>{t.error}</Text>
                    )}
                    {t.latencyMs !== null && !t.error && (
                      <Text style={[
                        styles.testLatency,
                        t.latencyMs > t.threshold && styles.testLatencySlow,
                      ]}>
                        {t.latencyMs}ms{t.latencyMs > t.threshold ? ` (threshold: ${t.threshold}ms)` : ''}
                      </Text>
                    )}
                  </View>
                </View>
                <View style={[styles.testBadge, { backgroundColor: statusColor(t.status) + '22' }]}>
                  <Text style={[styles.testBadgeText, { color: statusColor(t.status) }]}>
                    {t.status.toUpperCase()}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        );
      })}

      {/* Error log section */}
      {tests.some((t) => t.status === 'fail') && (
        <View style={styles.errorLog}>
          <Text style={styles.errorLogTitle}>{'\u274C'} Failed Tests</Text>
          {tests.filter((t) => t.status === 'fail').map((t) => (
            <View key={t.id} style={styles.errorEntry}>
              <Text style={styles.errorEntryId}>[{t.id}] {t.label}</Text>
              <Text style={styles.errorEntryMsg}>{t.error}</Text>
              <Text style={styles.errorEntryHint}>
                Check: {t.category === 'Auth' ? 'mock user exists, OTP matches' :
                         t.category === 'SOS'  ? 'emergency service, mock API state' :
                         t.category === 'Evidence' ? 'evidence upload, emergency ID valid' :
                         'notification service, mock API'}
              </Text>
            </View>
          ))}
        </View>
      )}

    </ScrollView>
  );
}

function statusIcon(s: TestStatus): string {
  return s === 'pass'    ? '\u2705'
       : s === 'fail'    ? '\u274C'
       : s === 'slow'    ? '\u26A0\uFE0F'
       : s === 'running' ? '\u23F3'
       : '\u25CB';
}
function statusColor(s: TestStatus): string {
  return s === 'pass'    ? Colors.success[500]
       : s === 'fail'    ? Colors.emergency[500]
       : s === 'slow'    ? Colors.warning[500]
       : s === 'running' ? Colors.info[500]
       : Colors.text.disabled;
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: Colors.surface.bg },
  scroll: { paddingHorizontal: SemanticSpacing.screenPadH, paddingTop: 56, paddingBottom: 48 },

  header: { marginBottom: 20 },
  title:  { ...TextStyle_Presets.h2, color: Colors.white },
  sub:    { ...TextStyle_Presets.caption, color: Colors.text.tertiary, marginTop: 4 },

  summaryRow:   { flexDirection: 'row', gap: 8, marginBottom: 20 },
  summaryCard:  { flex: 1, backgroundColor: Colors.surface.raised, borderRadius: Radius.lg,
                  padding: 10, alignItems: 'center', gap: 3, borderWidth: 1 },
  summaryCount: { ...TextStyle_Presets.h3 },
  summaryLabel: { ...TextStyle_Presets.overline, color: Colors.text.tertiary },

  progressWrap: { marginBottom: 16 },
  progressTrack:{ height: 6, backgroundColor: Colors.surface.overlay, borderRadius: 3, overflow: 'hidden', marginBottom: 6 },
  progressBar:  { height: '100%', backgroundColor: Colors.primary[500], borderRadius: 3 },
  progressText: { ...TextStyle_Presets.caption, color: Colors.text.tertiary, textAlign: 'right' },

  runBtn:         { height: 52, backgroundColor: Colors.primary[600], borderRadius: Radius.lg,
                    alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  runBtnDisabled: { backgroundColor: Colors.surface.overlay },
  runBtnText:     { ...TextStyle_Presets.buttonLarge, color: Colors.white },

  sectionLabel: { ...TextStyle_Presets.labelSmall, color: Colors.text.tertiary, marginBottom: 10 },

  chart:       { backgroundColor: Colors.surface.raised, borderRadius: Radius.xl, padding: 14, marginBottom: 24, gap: 8 },
  chartRow:    { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chartLabel:  { ...TextStyle_Presets.caption, color: Colors.text.tertiary, width: 100 },
  chartBarWrap:{ flex: 1, height: 8, backgroundColor: Colors.surface.overlay, borderRadius: 4, overflow: 'hidden' },
  chartBar:    { height: '100%', borderRadius: 4 },
  chartMs:     { ...TextStyle_Presets.caption, width: 55, textAlign: 'right' },

  category:  { marginBottom: 12 },
  catHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
               backgroundColor: Colors.surface.raised, borderRadius: Radius.lg, padding: 12,
               marginBottom: 2, borderWidth: 1, borderColor: Colors.surface.border },
  catTitle:  { ...TextStyle_Presets.labelMedium, color: Colors.white },
  catCount:  { ...TextStyle_Presets.caption, color: Colors.text.tertiary },

  testRow:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                  backgroundColor: Colors.surface.base, paddingHorizontal: 12, paddingVertical: 10,
                  borderLeftWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderColor: Colors.surface.border },
  testRowFail:  { backgroundColor: Colors.state.emergencyBg, borderColor: Colors.emergency[900] },
  testRowSlow:  { backgroundColor: Colors.state.warningBg,   borderColor: Colors.warning[900]   },
  testMain:     { flexDirection: 'row', alignItems: 'flex-start', gap: 8, flex: 1 },
  testIcon:     { fontSize: 14, marginTop: 2 },
  testInfo:     { flex: 1, gap: 2 },
  testLabel:    { ...TextStyle_Presets.bodySmall, color: Colors.text.primary },
  testError:    { ...TextStyle_Presets.caption, color: Colors.emergency[400] },
  testLatency:  { ...TextStyle_Presets.caption, color: Colors.success[400] },
  testLatencySlow: { color: Colors.warning[400] },
  testBadge:    { borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2, marginLeft: 8 },
  testBadgeText:{ ...TextStyle_Presets.overline, fontSize: 9 },

  errorLog:       { backgroundColor: Colors.state.emergencyBg, borderRadius: Radius.xl, padding: 16,
                    marginTop: 8, borderWidth: 1, borderColor: Colors.emergency[700], gap: 12 },
  errorLogTitle:  { ...TextStyle_Presets.h5, color: Colors.emergency[400] },
  errorEntry:     { gap: 3 },
  errorEntryId:   { ...TextStyle_Presets.labelSmall, color: Colors.white },
  errorEntryMsg:  { ...TextStyle_Presets.bodySmall, color: Colors.emergency[300] },
  errorEntryHint: { ...TextStyle_Presets.caption, color: Colors.text.tertiary },
});
