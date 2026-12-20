import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import Card from '../components/Card';
import PrimaryButton from '../components/PrimaryButton';
import ScreenHeader from '../components/ScreenHeader';
import { useAuth } from '../context/AuthContext';
import { colors, fontSize, insetSurface, radius, spacing } from '../theme';

function initialsOf(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  return parts
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function InfoRow({ icon, label, value, last = false }) {
  return (
    <View style={[styles.row, !last && styles.rowDivider]}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={16} color={colors.tealDeep} />
      </View>
      <View style={styles.rowBody}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
      </View>
    </View>
  );
}

export default function ProfileScreen({ navigation }) {
  const { user, signOut } = useAuth();
  const [loading, setLoading] = useState(false);
  const isAdmin = user.role === 'admin';
  const roleLabel = isAdmin ? 'Admin' : 'Mahasiswa';

  const handleLogout = () => {
    Alert.alert('Keluar', 'Anda yakin ingin keluar dari akun ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar',
        style: 'destructive',
        onPress: async () => {
          setLoading(true);
          await signOut();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader eyebrow="Akun Saya" title="Profil" />

        <Card style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initialsOf(user.name)}</Text>
          </View>
          <Text style={styles.name}>{user.name}</Text>
          <View style={styles.roleBadge}>
            <View style={styles.roleDot} />
            <Text style={styles.roleBadgeText}>{roleLabel}</Text>
          </View>
        </Card>

        <Card style={styles.infoCard}>
          <Text style={styles.sectionLabel}>Informasi Akun</Text>
          <InfoRow icon="person-outline" label="Nama" value={user.name} />
          <InfoRow icon="key-outline" label="NPM" value={user.npm} />
          <InfoRow icon="shield-checkmark-outline" label="Role" value={roleLabel} last />
        </Card>

        {isAdmin ? (
          <Card style={styles.infoCard}>
            <Text style={styles.sectionLabel}>Administrasi</Text>
            <Pressable
              onPress={() => navigation.navigate('Pengaturan')}
              accessibilityRole="button"
              accessibilityLabel="Buka pengaturan cetak"
              style={({ pressed }) => [styles.menuRow, pressed && styles.menuPressed]}
            >
              <View style={styles.rowIcon}>
                <Ionicons name="settings-outline" size={16} color={colors.tealDeep} />
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.menuTitle}>Pengaturan Cetak</Text>
                <Text style={styles.menuSubtitle}>Nama dan NIP dekan serta kaprodi pada PDF</Text>
              </View>
              <Ionicons name="chevron-forward" size={17} color={colors.muted} />
            </Pressable>
          </Card>
        ) : null}

        <PrimaryButton
          title="Keluar"
          variant="danger"
          onPress={handleLogout}
          loading={loading}
          style={styles.logout}
        />
        <Text style={styles.note}>
          Sesi login akan dihapus dari perangkat ini setelah Anda keluar.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  avatar: {
    ...insetSurface,
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.tealDeep,
  },
  name: {
    fontSize: fontSize.xl + 1,
    fontWeight: '700',
    color: colors.ink,
    marginTop: spacing.lg,
    textAlign: 'center',
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.tealSoft,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.pill,
    marginTop: spacing.sm,
  },
  roleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.tealDeep,
  },
  roleBadgeText: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.tealDeep,
  },
  infoCard: {
    marginTop: spacing.lg,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  menuPressed: {
    opacity: 0.7,
  },
  menuTitle: {
    fontSize: fontSize.md + 1,
    fontWeight: '700',
    color: colors.ink,
  },
  menuSubtitle: {
    fontSize: fontSize.sm,
    color: colors.muted,
    marginTop: 2,
  },
  sectionLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: colors.muted,
    marginBottom: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.tealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: {
    flex: 1,
  },
  rowLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  rowValue: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.ink,
    marginTop: 2,
  },
  logout: {
    marginTop: spacing.xl,
  },
  note: {
    fontSize: fontSize.sm + 1,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
  },
});
