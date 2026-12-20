import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, radius, shadows, spacing } from '../theme';

export default function RadioGroup({ label, options, value, onChange, error, style }) {
  return (
    <View style={[styles.wrap, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.row}>
        {options.map((option) => {
          const active = value === option.value;
          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              style={({ pressed }) => [
                styles.option,
                active && styles.optionActive,
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.radio, active && styles.radioActive]}>
                {active ? <View style={styles.dot} /> : null}
              </View>
              <Text style={[styles.optionText, active && styles.optionTextActive]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: spacing.lg - 2,
  },
  label: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: colors.muted,
    marginBottom: 6,
    marginLeft: 2,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm + 2,
  },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    ...shadows.soft,
  },
  optionActive: {
    backgroundColor: colors.tealSoft,
    borderColor: colors.teal,
  },
  pressed: {
    opacity: 0.82,
  },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#b7bfcd',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.panel,
  },
  radioActive: {
    borderColor: colors.tealDeep,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.tealDeep,
  },
  optionText: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.muted,
  },
  optionTextActive: {
    color: colors.tealDeep,
  },
  error: {
    fontSize: fontSize.sm,
    color: colors.danger,
    fontWeight: '500',
    marginTop: 5,
    marginLeft: 2,
  },
});
