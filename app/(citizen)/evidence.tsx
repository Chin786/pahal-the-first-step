import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Alert, Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { Radius, SemanticSpacing } from '@/theme/spacing';
import { EmergencyService } from '@/api/services/emergency.service';

type EvidenceItem = {
  id: string;
  type: 'photo' | 'video';
  uri: string;
  status: 'pending' | 'uploading' | 'uploaded' | 'failed';
};

export default function EvidenceScreen() {
  const [items, setItems]     = useState<EvidenceItem[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // For demo, use the last created emergency ID from the store
  const emergencyId = 'em_latest'; // In production, read from sos.store

  async function pickPhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera access is required to capture evidence.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: false,
    });
    if (!result.canceled && result.assets[0]) {
      addItem({ type: 'photo', uri: result.assets[0].uri });
    }
  }

  async function pickFromGallery() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      quality: 0.8,
      allowsMultipleSelection: true,
    });
    if (!result.canceled) {
      result.assets.forEach((a) => addItem({ type: a.type === 'video' ? 'video' : 'photo', uri: a.uri }));
    }
  }

  function addItem(item: Omit<EvidenceItem, 'id' | 'status'>) {
    const ev: EvidenceItem = { id: `local_${Date.now()}`, status: 'pending', ...item };
    setItems((prev) => [...prev, ev]);
    uploadItem(ev);
  }

  async function uploadItem(item: EvidenceItem) {
    setItems((prev) => prev.map((e) => e.id === item.id ? { ...e, status: 'uploading' } : e));
    let attempt = 0;
    while (attempt < 3) {
      try {
        await EmergencyService.uploadEvidence(emergencyId, { type: item.type, uri: item.uri });
        setItems((prev) => prev.map((e) => e.id === item.id ? { ...e, status: 'uploaded' } : e));
        return;
      } catch {
        attempt++;
        if (attempt >= 3) {
          setItems((prev) => prev.map((e) => e.id === item.id ? { ...e, status: 'failed' } : e));
        } else {
          await new Promise((r) => setTimeout(r, 1000 * attempt));
        }
      }
    }
  }

  async function handleSubmit() {
    setSubmitting(true);
    // Navigate to status screen regardless of upload state
    setTimeout(() => {
      router.push('/(citizen)/status');
    }, 800);
  }

  const uploadedCount = items.filter((i) => i.status === 'uploaded').length;

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} testID="evidence-screen">

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.activeBadge}>
            <Text style={styles.activeDot}>{'\u2022'}</Text>
            <Text style={styles.activeText}>SOS ACTIVE</Text>
          </View>
          <Text style={styles.title}>Add Evidence</Text>
          <Text style={styles.sub}>Photos and videos help responders understand the situation faster.</Text>
        </View>

        {/* Upload buttons */}
        <View style={styles.uploadRow}>
          <TouchableOpacity style={[styles.uploadBtn, styles.uploadCamera]} onPress={pickPhoto} testID="capture-photo">
            <Text style={styles.uploadEmoji}>{'\uD83D\uDCF7'}</Text>
            <Text style={styles.uploadLabel}>Camera</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.uploadBtn, styles.uploadGallery]} onPress={pickFromGallery} testID="pick-gallery">
            <Text style={styles.uploadEmoji}>{'\uD83D\uDDBC\uFE0F'}</Text>
            <Text style={styles.uploadLabel}>Gallery</Text>
          </TouchableOpacity>
        </View>

        {/* Evidence grid */}
        {items.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>
              Evidence ({uploadedCount}/{items.length} uploaded)
            </Text>
            <View style={styles.grid}>
              {items.map((item) => (
                <View key={item.id} style={styles.thumb} testID={`evidence-item-${item.id}`}>
                  <Image source={{ uri: item.uri }} style={styles.thumbImg} />
                  <View style={[styles.statusOverlay, { backgroundColor: statusColor(item.status) + 'CC' }]}>
                    <Text style={styles.statusEmoji}>{statusEmoji(item.status)}</Text>
                  </View>
                  {item.type === 'video' && (
                    <View style={styles.videoBadge}><Text style={styles.videoBadgeText}>VID</Text></View>
                  )}
                </View>
              ))}
            </View>
          </>
        )}

        {items.length === 0 && (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyEmoji}>{'\uD83D\uDCF8'}</Text>
            <Text style={styles.emptyText}>No evidence added yet</Text>
            <Text style={styles.emptyHint}>Evidence is optional but helps responders</Text>
          </View>
        )}
      </ScrollView>

      {/* Bottom action */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.skipBtn}
          onPress={() => router.push('/(citizen)/status')}
          testID="skip-evidence"
        >
          <Text style={styles.skipText}>Skip for now</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.submitBtn, submitting && styles.submitBtnLoading]}
          onPress={handleSubmit}
          disabled={submitting}
          testID="submit-evidence"
        >
          <Text style={styles.submitText}>
            {submitting ? 'Submitting...' : `Submit${uploadedCount > 0 ? ` (${uploadedCount})` : ''}`}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function statusColor(status: EvidenceItem['status']) {
  return status === 'uploaded'  ? Colors.success[600]
       : status === 'uploading' ? Colors.warning[600]
       : status === 'failed'    ? Colors.emergency[600]
       : Colors.neutral[700];
}
function statusEmoji(status: EvidenceItem['status']) {
  return status === 'uploaded'  ? '\u2705'
       : status === 'uploading' ? '\u23F3'
       : status === 'failed'    ? '\u274C'
       : '\u23F3';
}

const THUMB_SIZE = 100;
const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: Colors.surface.bg },
  scroll: { paddingHorizontal: SemanticSpacing.screenPadH, paddingTop: 56, paddingBottom: 120 },

  header:     { marginBottom: 24 },
  activeBadge:{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.state.emergencyBg,
                alignSelf: 'flex-start', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4,
                borderWidth: 1, borderColor: Colors.emergency[700], marginBottom: 12 },
  activeDot:  { color: Colors.emergency[400], fontSize: 18, lineHeight: 18 },
  activeText: { ...TextStyle_Presets.overline, color: Colors.emergency[400] },
  title:      { ...TextStyle_Presets.h2, color: Colors.white, marginBottom: 6 },
  sub:        { ...TextStyle_Presets.bodySmall, color: Colors.text.tertiary },

  uploadRow:    { flexDirection: 'row', gap: 12, marginBottom: 24 },
  uploadBtn:    { flex: 1, alignItems: 'center', gap: 8, borderRadius: Radius.xl, paddingVertical: 20,
                  borderWidth: 1.5, borderStyle: 'dashed' },
  uploadCamera: { borderColor: Colors.primary[600], backgroundColor: Colors.state.primaryBg },
  uploadGallery:{ borderColor: Colors.info[600],    backgroundColor: Colors.state.infoBg },
  uploadEmoji:  { fontSize: 32 },
  uploadLabel:  { ...TextStyle_Presets.labelMedium, color: Colors.text.secondary },

  sectionLabel: { ...TextStyle_Presets.labelSmall, color: Colors.text.tertiary, marginBottom: 12 },
  grid:         { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  thumb:        { width: THUMB_SIZE, height: THUMB_SIZE, borderRadius: Radius.md, overflow: 'hidden', position: 'relative' },
  thumbImg:     { width: '100%', height: '100%', backgroundColor: Colors.surface.raised },
  statusOverlay:{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' },
  statusEmoji:  { fontSize: 28 },
  videoBadge:   { position: 'absolute', top: 4, right: 4, backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: 4, paddingHorizontal: 4, paddingVertical: 2 },
  videoBadgeText: { ...TextStyle_Presets.overline, color: Colors.white, fontSize: 8 },

  emptyBox:  { alignItems: 'center', gap: 8, paddingVertical: 48, backgroundColor: Colors.surface.raised,
               borderRadius: Radius.xl, borderWidth: 1, borderStyle: 'dashed', borderColor: Colors.surface.border },
  emptyEmoji:{ fontSize: 48 },
  emptyText: { ...TextStyle_Presets.bodyMedium, color: Colors.text.secondary },
  emptyHint: { ...TextStyle_Presets.caption, color: Colors.text.disabled },

  footer:     { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: Colors.surface.base,
                borderTopWidth: 1, borderTopColor: Colors.surface.divider, padding: 16, flexDirection: 'row', gap: 12 },
  skipBtn:    { flex: 1, height: 48, alignItems: 'center', justifyContent: 'center',
                borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.surface.border },
  skipText:   { ...TextStyle_Presets.buttonMedium, color: Colors.text.tertiary },
  submitBtn:  { flex: 2, height: 48, alignItems: 'center', justifyContent: 'center',
                backgroundColor: Colors.primary[600], borderRadius: Radius.lg },
  submitBtnLoading: { backgroundColor: Colors.surface.overlay },
  submitText: { ...TextStyle_Presets.buttonMedium, color: Colors.white },
});
