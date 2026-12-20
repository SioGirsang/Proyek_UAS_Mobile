import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, fontSize, insetSurface, radius, spacing } from '../theme';

export default function FormField({
  label,
  value,
  onChangeText,
  error,
  editable = true,
  style,
  inputStyle,
  multiline = false,
  ...rest
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.wrap, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        style={[
          styles.input,
          multiline && styles.multiline,
          focused && styles.focused,
          !editable && styles.disabled,
          error && styles.inputError,
          inputStyle,
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={colors.muted}
        editable={editable}
        multiline={multiline}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...rest}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

export function SelectField({
  label,
  value,
  placeholder = 'Pilih...',
  onPress,
  error,
  disabled = false,
  style,
  icon = 'chevron-down',
}) {
  return (
    <View style={[styles.wrap, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        style={({ pressed }) => [
          styles.input,
          styles.select,
          disabled && styles.disabled,
          pressed && !disabled && styles.selectPressed,
          error && styles.inputError,
        ]}
      >
        <Text
          style={[styles.selectText, !value && styles.placeholder, disabled && styles.disabledText]}
          numberOfLines={1}
        >
          {value || placeholder}
        </Text>
        <Ionicons name={icon} size={18} color={disabled ? colors.muted : colors.tealDeep} />
      </Pressable>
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
  input: {
    ...insetSurface,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 48,
    fontSize: fontSize.lg,
    color: colors.ink,
  },
  multiline: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  focused: {
    borderColor: colors.teal,
  },
  disabled: {
    backgroundColor: '#e9ecf1',
    color: colors.muted,
  },
  disabledText: {
    color: colors.muted,
  },
  inputError: {
    borderColor: '#e2a3a3',
  },
  select: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectPressed: {
    opacity: 0.8,
  },
  selectText: {
    flex: 1,
    fontSize: fontSize.lg,
    color: colors.ink,
    marginRight: 8,
  },
  placeholder: {
    color: colors.muted,
  },
  error: {
    fontSize: fontSize.sm,
    color: colors.danger,
    fontWeight: '500',
    marginTop: 5,
    marginLeft: 2,
  },
});
