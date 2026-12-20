import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, fontSize, radius, shadows, spacing } from '../theme';

function ActionButton({ icon, onPress, label, variant }) {
  const primary = variant === 'primary';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [
        styles.actionBtn,
        primary ? styles.actionPrimary : styles.actionSoft,
        pressed && styles.pressed,
      ]}
    >
      <Ionicons name={icon} size={20} color={primary ? colors.white : colors.ink} />
    </Pressable>
  );
}

export default function ScreenHeader({
  eyebrow,
  title,
  onBack,
  actionIcon,
  onAction,
  actionLabel,
  actionVariant = 'primary',
}) {
  if (onBack) {
    return (
      <View style={styles.row}>
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          hitSlop={6}
          style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
        >
          <Ionicons name="arrow-back" size={20} color={colors.ink} />
        </Pressable>
        <View style={styles.center}>
          {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
          <Text style={styles.centerTitle} numberOfLines={1}>
            {title}
          </Text>
        </View>
        {actionIcon ? (
          <ActionButton
            icon={actionIcon}
            onPress={onAction}
            label={actionLabel}
            variant={actionVariant}
          />
        ) : (
          <View style={styles.spacer} />
        )}
      </View>
    );
  }

  return (
    <View style={styles.row}>
      <View style={styles.left}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.title}>{title}</Text>
      </View>
      {actionIcon ? (
        <ActionButton
          icon={actionIcon}
          onPress={onAction}
          label={actionLabel}
          variant={actionVariant}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  left: {
    flex: 1,
    marginRight: spacing.md,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  eyebrow: {
    fontSize: fontSize.xs,
    color: colors.muted,
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontWeight: '600',
    marginBottom: 2,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: colors.ink,
  },
  centerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.soft,
  },
  spacer: {
    width: 40,
    height: 40,
  },
  actionBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  actionPrimary: {
    backgroundColor: colors.teal,
    borderColor: 'transparent',
    ...shadows.teal,
  },
  actionSoft: {
    backgroundColor: colors.panel,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    ...shadows.soft,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
});
