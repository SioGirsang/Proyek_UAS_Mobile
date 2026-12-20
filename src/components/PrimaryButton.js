import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { colors, fontSize, radius, shadows } from '../theme';

const PALETTES = {
  primary: {
    container: {
      backgroundColor: colors.teal,
      borderColor: 'transparent',
      ...shadows.teal,
    },
    text: colors.white,
    spinner: colors.white,
  },
  secondary: {
    container: {
      backgroundColor: colors.panel,
      borderColor: 'rgba(255, 255, 255, 0.8)',
      ...shadows.soft,
    },
    text: colors.ink,
    spinner: colors.ink,
  },
  danger: {
    container: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
      ...shadows.soft,
    },
    text: colors.danger,
    spinner: colors.danger,
  },
};

export default function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  style,
  textStyle,
}) {
  const isDisabled = disabled || loading;
  const palette = PALETTES[variant] || PALETTES.primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        palette.container,
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
    >
      {loading ? <ActivityIndicator size="small" color={palette.spinner} /> : null}
      <Text style={[styles.text, { color: palette.text }, textStyle]}>
        {loading ? 'Memproses...' : title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  text: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.99 }],
  },
});
