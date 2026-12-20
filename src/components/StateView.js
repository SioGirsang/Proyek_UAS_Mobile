import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import PrimaryButton from './PrimaryButton';
import { colors, fontSize, insetSurface, radius, spacing } from '../theme';

export default function StateView({
  loading = false,
  error = null,
  empty = false,
  emptyTitle = 'Belum ada data',
  emptyText,
  onRetry,
  compact = false,
  children,
}) {
  if (loading) {
    return (
      <View style={[styles.wrap, compact && styles.compact]}>
        <ActivityIndicator size="large" color={colors.tealDeep} />
        <Text style={styles.message}>Memuat data...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.wrap, compact && styles.compact]}>
        <View style={[styles.iconWrap, { backgroundColor: colors.amberSoft }]}>
          <Ionicons name="cloud-offline-outline" size={28} color={colors.amber} />
        </View>
        <Text style={styles.title}>Gagal Memuat Data</Text>
        <Text style={styles.message}>{error}</Text>
        {onRetry ? (
          <PrimaryButton title="Coba lagi" onPress={onRetry} style={styles.retry} />
        ) : null}
      </View>
    );
  }

  if (empty) {
    return (
      <View style={[styles.wrap, compact && styles.compact]}>
        <View style={styles.iconWrap}>
          <Ionicons name="file-tray-outline" size={28} color={colors.muted} />
        </View>
        <Text style={styles.title}>{emptyTitle}</Text>
        {emptyText ? <Text style={styles.message}>{emptyText}</Text> : null}
      </View>
    );
  }

  return children || null;
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: 44,
  },
  compact: {
    paddingVertical: spacing.xxl,
  },
  iconWrap: {
    ...insetSurface,
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  message: {
    fontSize: fontSize.md - 1,
    color: colors.muted,
    marginTop: 6,
    textAlign: 'center',
    lineHeight: 18,
  },
  retry: {
    marginTop: spacing.lg,
    minWidth: 160,
  },
});
