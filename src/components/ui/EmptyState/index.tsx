import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { Colors } from '@/theme/colors';
import { TextStyle_Presets } from '@/theme/typography';
import { SemanticSpacing } from '@/theme/spacing';
import { Button } from '../Button';

export type EmptyStateType =
  | 'no_data'
  | 'no_incidents'
  | 'no_notifications'
  | 'offline'
  | 'permission_denied'
  | 'search_empty'
  | 'custom';

export interface EmptyStateProps {
  type?:            EmptyStateType;
  title?:           string;
  message?:         string;
  icon?:            React.ReactNode;
  action?:          { label: string; onPress: () => void; variant?: 'primary' | 'outline' };
  secondaryAction?: { label: string; onPress: () => void };
  style?:           StyleProp<ViewStyle>;
  testID?:          string;
}

const PRESETS: Record<EmptyStateType, { emoji: string; title: string; message: string }> = {
  no_data:           { emoji: '\uD83D\uDCC2', title: 'Nothing here yet',      message: 'Data will appear here once available.'                  },
  no_incidents:      { emoji: '\uD83D\uDEE1', title: 'All clear',             message: 'No active emergencies in your area right now.'           },
  no_notifications:  { emoji: '\uD83D\uDD14', title: "You're all caught up",  message: 'No new notifications at this time.'                      },
  offline:           { emoji: '\uD83D\uDCE1', title: 'No connection',         message: 'Check your network and try again.'                       },
  permission_denied: { emoji: '\uD83D\uDD12', title: 'Permission required',   message: 'Grant access to continue using this feature.'            },
  search_empty:      { emoji: '\uD83D\uDD0D', title: 'No results found',      message: 'Try different keywords or filters.'                      },
  custom:            { emoji: '\uD83D\uDCCB', title: 'Nothing to show',       message: 'Check back later.'                                      },
};

export const EmptyState = React.memo(function EmptyState({
  type    = 'no_data',
  title,
  message,
  icon,
  action,
  secondaryAction,
  style,
  testID,
}: EmptyStateProps) {
  const preset         = PRESETS[type];
  const displayTitle   = title   ?? preset.title;
  const displayMessage = message ?? preset.message;

  return (
    <View
      style={[styles.container, style]}
      accessible
      accessibilityLabel={`${displayTitle}. ${displayMessage}`}
      testID={testID}
    >
      {icon ? (
        <View style={styles.iconWrapper}>{icon}</View>
      ) : (
        <Text style={styles.emoji} accessibilityElementsHidden>{preset.emoji}</Text>
      )}

      <View style={styles.textGroup}>
        <Text style={styles.title}>{displayTitle}</Text>
        <Text style={styles.message}>{displayMessage}</Text>
      </View>

      {(action || secondaryAction) && (
        <View style={styles.actions}>
          {action && (
            <Button
              label={action.label}
              onPress={action.onPress}
              variant={action.variant ?? 'primary'}
              size="md"
            />
          )}
          {secondaryAction && (
            <Button
              label={secondaryAction.label}
              onPress={secondaryAction.onPress}
              variant="ghost"
              size="md"
            />
          )}
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems:        'center',
    justifyContent:    'center',
    paddingVertical:   SemanticSpacing.insetXL * 2,
    paddingHorizontal: SemanticSpacing.insetXL,
    gap:               20,
  },
  iconWrapper: {
    width:           80,
    height:          80,
    alignItems:      'center',
    justifyContent:  'center',
    backgroundColor: Colors.surface.raised,
    borderRadius:    40,
    marginBottom:    4,
  },
  emoji:     { fontSize: 52, textAlign: 'center' },
  textGroup: { alignItems: 'center', gap: 8 },
  title:     { ...TextStyle_Presets.h4, color: Colors.text.primary,   textAlign: 'center' },
  message:   { ...TextStyle_Presets.bodyMedium, color: Colors.text.tertiary, textAlign: 'center', lineHeight: 22 },
  actions:   { gap: 10, alignItems: 'center', marginTop: 8 },
});
