import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PrimaryButton from './PrimaryButton';
import { colors, fontSize, radius, shadows, spacing } from '../theme';

export default function PickerModal({
  visible,
  title,
  options = [],
  value,
  onChange,
  onClose,
  multiple = false,
  confirmLabel = 'Simpan Pilihan',
}) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState([]);

  useEffect(() => {
    if (visible) {
      setDraft(Array.isArray(value) ? value : []);
    }
  }, [visible, value]);

  const handlePress = (option) => {
    if (multiple) {
      setDraft((current) =>
        current.includes(option.value)
          ? current.filter((item) => item !== option.value)
          : [...current, option.value]
      );
      return;
    }
    onChange(option.value);
    onClose();
  };

  const handleConfirm = () => {
    onChange(draft);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Tutup pilihan" />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Tutup"
            >
              <Ionicons name="close" size={22} color={colors.ink} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {options.length === 0 ? (
              <Text style={styles.empty}>Tidak ada pilihan tersedia</Text>
            ) : (
              options.map((option) => {
                const active = multiple ? draft.includes(option.value) : value === option.value;
                return (
                  <Pressable
                    key={String(option.value)}
                    onPress={() => handlePress(option)}
                    accessibilityRole={multiple ? 'checkbox' : 'button'}
                    accessibilityState={multiple ? { checked: active } : { selected: active }}
                    style={({ pressed }) => [
                      styles.option,
                      active && styles.optionActive,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View style={styles.optionBody}>
                      <Text style={[styles.optionLabel, active && styles.optionLabelActive]}>
                        {option.label}
                      </Text>
                      {option.subtitle ? (
                        <Text style={styles.optionSubtitle}>{option.subtitle}</Text>
                      ) : null}
                    </View>
                    {multiple ? (
                      <Ionicons
                        name={active ? 'checkbox' : 'square-outline'}
                        size={22}
                        color={active ? colors.tealDeep : colors.muted}
                      />
                    ) : active ? (
                      <Ionicons name="checkmark-circle" size={22} color={colors.tealDeep} />
                    ) : null}
                  </Pressable>
                );
              })
            )}
          </ScrollView>

          {multiple ? (
            <PrimaryButton title={confirmLabel} onPress={handleConfirm} style={styles.confirm} />
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 22, 32, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingHorizontal: spacing.xl - 2,
    paddingTop: spacing.md,
    maxHeight: '82%',
    ...shadows.raised,
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#c9d0db',
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
    flex: 1,
    marginRight: spacing.md,
  },
  list: {
    flexGrow: 0,
    flexShrink: 1,
  },
  listContent: {
    paddingBottom: spacing.xs,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.panel,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.lg - 2,
    marginBottom: spacing.sm + 2,
    ...shadows.soft,
  },
  optionActive: {
    backgroundColor: colors.tealSoft,
    borderColor: colors.teal,
  },
  pressed: {
    opacity: 0.82,
  },
  optionBody: {
    flex: 1,
  },
  optionLabel: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.ink,
  },
  optionLabelActive: {
    color: colors.tealDeep,
  },
  optionSubtitle: {
    fontSize: fontSize.sm,
    color: colors.muted,
    marginTop: 2,
  },
  empty: {
    fontSize: fontSize.md,
    color: colors.muted,
    textAlign: 'center',
    paddingVertical: spacing.xxl,
  },
  confirm: {
    marginTop: spacing.md,
  },
});
