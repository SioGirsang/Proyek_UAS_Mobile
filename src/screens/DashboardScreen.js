import React, { useCallback, useRef, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import Card from '../components/Card';
import StateView from '../components/StateView';
import { getDashboard } from '../api/dashboard';
import { setKrsDibuka } from '../api/periode';
import { useAuth } from '../context/AuthContext';
import { colors, fontSize, radius, shadows, spacing } from '../theme';

const STATUS_LABEL = {
  draft: 'Draft',
  menunggu: 'Menunggu Verifikasi',
  terverifikasi: 'Terverifikasi',
  ditolak: 'Ditolak',
};

const STATUS_COLOR = {
  draft: colors.muted,
  menunggu: colors.amber,
  terverifikasi: colors.tealDeep,
  ditolak: colors.danger,
};

function StatTile({ icon, value, label, tint, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
      style={({ pressed }) => [styles.statTile, pressed && styles.pressed]}
    >
      <View style={[styles.statIcon, { backgroundColor: tint }]}>
        <Ionicons name={icon} size={19} color={colors.white} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Pressable>
  );
}

function InfoLine({ icon, label, value }) {
  return (
    <View style={styles.infoLine}>
      <Ionicons name={icon} size={14} color={colors.tealDeep} />
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

export default function DashboardScreen({ navigation }) {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [error, setError] = useState('');
  const requestRef = useRef(0);
  const hasLoadedRef = useRef(false);

  const load = useCallback(async (mode = 'focus') => {
    const requestId = ++requestRef.current;
    if (mode === 'refresh') {
      setRefreshing(true);
    } else if (!hasLoadedRef.current) {
      setLoading(true);
    }
    setError('');

    try {
      const result = await getDashboard();
      if (requestId !== requestRef.current) {
        return;
      }
      setData(result.data);
      hasLoadedRef.current = true;
    } catch (err) {
      if (requestId !== requestRef.current) {
        return;
      }
      setError(err.message || 'Tidak dapat terhubung ke server');
    } finally {
      if (requestId === requestRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load('focus');
      return () => {
        requestRef.current += 1;
      };
    }, [load])
  );

  const handleToggleKrs = () => {
    const periode = data?.periode;
    if (!periode || toggling) {
      return;
    }
    const next = !periode.krs_dibuka;
    Alert.alert(
      next ? 'Buka Pengisian KRS' : 'Tutup Pengisian KRS',
      next
        ? `Mahasiswa dapat mengisi KRS ${periode.tahun_akademik} ${periode.semester}.`
        : `Mahasiswa tidak dapat mengisi KRS ${periode.tahun_akademik} ${periode.semester}.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: next ? 'Buka' : 'Tutup',
          style: next ? 'default' : 'destructive',
          onPress: async () => {
            setToggling(true);
            try {
              const result = await setKrsDibuka(periode.id, next);
              Alert.alert('Berhasil', result.message);
              load('refresh');
            } catch (err) {
              Alert.alert('Gagal', err.message || 'Status KRS gagal diubah');
            } finally {
              setToggling(false);
            }
          },
        },
      ]
    );
  };

  const roleLabel = user.role === 'admin' ? 'Admin' : 'Mahasiswa';

  if (loading && !data) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.centerFill}>
          <StateView loading />
        </View>
      </SafeAreaView>
    );
  }

  if (error && !data) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.centerFill}>
          <StateView error={error} onRetry={() => load('focus')} />
        </View>
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.centerFill}>
          <StateView error="Data dashboard tidak tersedia" onRetry={() => load('focus')} />
        </View>
      </SafeAreaView>
    );
  }

  const isAdmin = data.role === 'admin';
  const periode = data.periode;
  const KrsIcon = periode?.krs_dibuka ? 'lock-open-outline' : 'lock-closed-outline';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load('refresh')}
            tintColor={colors.tealDeep}
            colors={[colors.tealDeep]}
            progressBackgroundColor={colors.panel}
          />
        }
      >
        <View style={styles.topbar}>
          <View style={styles.brand}>
            <Image source={require('../../assets/logo.png')} style={styles.logo} />
            <View>
              <Text style={styles.brandName}>SIAKAD Mini</Text>
              <Text style={styles.brandSub}>Sistem Informasi Akademik</Text>
            </View>
          </View>
          <View style={styles.rolePill}>
            <View style={styles.roleDot} />
            <Text style={styles.roleText}>{roleLabel}</Text>
          </View>
        </View>

        <Text style={styles.greetingSmall}>Selamat datang,</Text>
        <Text style={styles.greetingBig}>{user.name}</Text>

        {error ? (
          <View style={styles.inlineError}>
            <Ionicons name="alert-circle" size={16} color={colors.danger} />
            <Text style={styles.inlineErrorText}>{error}</Text>
            <Pressable onPress={() => load('focus')} hitSlop={8}>
              <Text style={styles.inlineRetry}>Coba lagi</Text>
            </Pressable>
          </View>
        ) : null}

        {isAdmin ? (
          <>
            <Pressable
              onPress={() => navigation.navigate('KRS')}
              accessibilityRole="button"
              accessibilityLabel="Lihat KRS menunggu verifikasi"
              style={({ pressed }) => [styles.hero, pressed && styles.pressed]}
            >
              <View style={styles.heroOrbAmber} />
              <View style={styles.heroOrbTeal} />
              <View style={styles.heroContent}>
                <Text style={styles.heroEyebrow}>— Menunggu Tindakan</Text>
                <View style={styles.heroNumberRow}>
                  <Text style={styles.heroNumber}>{data.krs_menunggu}</Text>
                  <Text style={styles.heroUnit}>KRS</Text>
                </View>
                <Text style={styles.heroLabel}>Pengajuan KRS menunggu verifikasi Anda</Text>
                <View style={styles.heroChips}>
                  <View style={styles.heroChip}>
                    <Text style={styles.heroChipText}>{data.total_krs} total pengajuan</Text>
                  </View>
                  <View style={styles.heroChip}>
                    <Text style={styles.heroChipText}>Kelola ›</Text>
                  </View>
                </View>
              </View>
            </Pressable>

            <View style={styles.statRow}>
              <StatTile
                icon="people"
                value={data.total_mahasiswa}
                label="Mahasiswa"
                tint={colors.teal}
                onPress={() => navigation.navigate('Mahasiswa')}
              />
              <StatTile
                icon="book"
                value={data.total_matakuliah}
                label="Mata Kuliah"
                tint={colors.amber}
                onPress={() => navigation.navigate('MataKuliah')}
              />
              <StatTile
                icon="document-text"
                value={data.krs_menunggu}
                label="Menunggu"
                tint={colors.violet}
                onPress={() => navigation.navigate('KRS')}
              />
            </View>

            <Card style={styles.periodeCard}>
              <View style={styles.periodeHead}>
                <View style={styles.periodeIcon}>
                  <Ionicons name={KrsIcon} size={20} color={colors.tealDeep} />
                </View>
                <View style={styles.periodeBody}>
                  <Text style={styles.periodeLabel}>Periode Aktif</Text>
                  <Text style={styles.periodeValue}>
                    {periode
                      ? `${periode.tahun_akademik} · ${periode.semester}`
                      : 'Belum ada periode aktif'}
                  </Text>
                </View>
              </View>
              <Text style={styles.periodeStatus}>
                Pengisian KRS {periode?.krs_dibuka ? 'dibuka untuk mahasiswa' : 'sedang ditutup'}.
              </Text>
              {periode ? (
                <Pressable
                  onPress={handleToggleKrs}
                  disabled={toggling}
                  style={({ pressed }) => [
                    styles.toggleButton,
                    periode.krs_dibuka ? styles.toggleClose : styles.toggleOpen,
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={periode.krs_dibuka ? 'Tutup pengisian KRS' : 'Buka pengisian KRS'}
                >
                  <Ionicons
                    name={periode.krs_dibuka ? 'lock-closed-outline' : 'lock-open-outline'}
                    size={16}
                    color={periode.krs_dibuka ? colors.danger : colors.tealDeep}
                  />
                  <Text
                    style={[
                      styles.toggleText,
                      { color: periode.krs_dibuka ? colors.danger : colors.tealDeep },
                    ]}
                  >
                    {toggling
                      ? 'Menyimpan...'
                      : periode.krs_dibuka
                        ? 'Tutup Pengisian KRS'
                        : 'Buka Pengisian KRS'}
                  </Text>
                </Pressable>
              ) : null}
            </Card>
          </>
        ) : (
          <>
            <Pressable
              onPress={() => navigation.navigate('KHS')}
              accessibilityRole="button"
              accessibilityLabel="Lihat KHS"
              style={({ pressed }) => [styles.hero, pressed && styles.pressed]}
            >
              <View style={styles.heroOrbAmber} />
              <View style={styles.heroOrbTeal} />
              <View style={styles.heroContent}>
                <Text style={styles.heroEyebrow}>— Ringkasan Akademik</Text>
                <View style={styles.heroNumberRow}>
                  <Text style={styles.heroNumber}>{data.ipk ?? '-'}</Text>
                  <Text style={styles.heroUnit}>IPK</Text>
                </View>
                <Text style={styles.heroLabel}>{data.total_sks_lulus} SKS bernilai dari KRS terverifikasi</Text>
                <View style={styles.heroChips}>
                  <View style={styles.heroChip}>
                    <Text style={styles.heroChipText}>Lihat KHS ›</Text>
                  </View>
                </View>
              </View>
            </Pressable>

            {data.profil ? (
              <Card style={styles.profilCard}>
                <View style={styles.profilHead}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{data.profil.nama.slice(0, 2).toUpperCase()}</Text>
                  </View>
                  <View style={styles.profilBody}>
                    <Text style={styles.profilName} numberOfLines={1}>{data.profil.nama}</Text>
                    <Text style={styles.profilMeta}>{data.profil.nim} · Kelas {data.profil.kelas}</Text>
                  </View>
                  <View style={styles.semesterBadge}>
                    <Text style={styles.semesterText}>Sem {data.profil.semester}</Text>
                  </View>
                </View>
                <InfoLine icon="school-outline" label="Prodi" value={`${data.profil.program_studi} (${data.profil.jenjang})`} />
                <InfoLine icon="business-outline" label="Fakultas" value={data.profil.fakultas} />
                <InfoLine icon="calendar-outline" label="Angkatan" value={String(data.profil.angkatan)} />
              </Card>
            ) : null}

            <Card style={styles.periodeCard}>
              <View style={styles.periodeHead}>
                <View style={styles.periodeIcon}>
                  <Ionicons name={KrsIcon} size={20} color={colors.tealDeep} />
                </View>
                <View style={styles.periodeBody}>
                  <Text style={styles.periodeLabel}>KRS Periode Ini</Text>
                  <Text style={styles.periodeValue}>
                    {periode
                      ? `${periode.tahun_akademik} · ${periode.semester}`
                      : 'Belum ada periode aktif'}
                  </Text>
                </View>
              </View>

              {data.krs_aktif ? (
                <>
                  <View style={styles.krsStatusRow}>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: `${STATUS_COLOR[data.krs_aktif.status]}22` },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          { color: STATUS_COLOR[data.krs_aktif.status] },
                        ]}
                      >
                        {STATUS_LABEL[data.krs_aktif.status] || data.krs_aktif.status}
                      </Text>
                    </View>
                    <Text style={styles.krsSks}>
                      {data.krs_aktif.jumlah_mk} MK · {data.krs_aktif.total_sks} SKS
                    </Text>
                  </View>
                  {data.krs_aktif.catatan ? (
                    <Text style={styles.krsCatatan}>Catatan admin: {data.krs_aktif.catatan}</Text>
                  ) : null}
                  <Pressable
                    onPress={() => navigation.navigate('KRS')}
                    style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}
                  >
                    <Text style={styles.linkText}>
                      {data.krs_aktif.status === 'terverifikasi' ? 'Lihat & Cetak KRS' : 'Lihat KRS'}
                    </Text>
                    <Ionicons name="chevron-forward" size={15} color={colors.tealDeep} />
                  </Pressable>
                </>
              ) : (
                <>
                  <Text style={styles.periodeStatus}>
                    {periode?.krs_dibuka
                      ? 'Belum ada KRS. Isi KRS sekarang.'
                      : 'Pengisian KRS belum dibuka admin.'}
                  </Text>
                  <Pressable
                    onPress={() => navigation.navigate('KRS')}
                    style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}
                  >
                    <Text style={styles.linkText}>Buka halaman KRS</Text>
                    <Ionicons name="chevron-forward" size={15} color={colors.tealDeep} />
                  </Pressable>
                </>
              )}
            </Card>

            {data.notifikasi_belum_dibaca > 0 ? (
              <Card style={styles.notifCard}>
                <Ionicons name="notifications-outline" size={20} color={colors.amber} />
                <Text style={styles.notifText}>
                  {data.notifikasi_belum_dibaca} notifikasi belum dibaca.
                </Text>
              </Card>
            ) : null}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  centerFill: { flex: 1, justifyContent: 'center' },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  topbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  logo: { width: 44, height: 44, borderRadius: 14 },
  brandName: { fontSize: fontSize.lg + 1, fontWeight: '700', color: colors.ink, letterSpacing: -0.1 },
  brandSub: {
    fontSize: fontSize.xs - 1,
    color: colors.muted,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginTop: 2,
    fontWeight: '600',
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.tealSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  roleDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.tealDeep },
  roleText: { fontSize: fontSize.sm, fontWeight: '700', color: colors.tealDeep },
  greetingSmall: { fontSize: fontSize.md, color: colors.muted, letterSpacing: 0.2 },
  greetingBig: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.3,
    marginTop: 2,
    marginBottom: spacing.lg + 2,
  },
  inlineError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  inlineErrorText: { flex: 1, fontSize: fontSize.sm + 1, color: colors.danger, fontWeight: '600' },
  inlineRetry: { fontSize: fontSize.sm + 1, fontWeight: '700', color: colors.danger },
  hero: {
    backgroundColor: colors.featureFrom,
    borderRadius: radius.xl + 2,
    padding: spacing.xl,
    overflow: 'hidden',
    ...shadows.raised,
  },
  pressed: { opacity: 0.9, transform: [{ scale: 0.995 }] },
  heroOrbAmber: {
    position: 'absolute',
    right: -46,
    top: -56,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(245, 158, 11, 0.42)',
  },
  heroOrbTeal: {
    position: 'absolute',
    right: 54,
    bottom: -78,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(45, 212, 191, 0.22)',
  },
  heroContent: { position: 'relative' },
  heroEyebrow: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: 'rgba(255, 255, 255, 0.7)',
  },
  heroNumberRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: spacing.sm },
  heroNumber: {
    fontSize: fontSize.hero,
    fontWeight: '300',
    lineHeight: 52,
    letterSpacing: -1.6,
    color: colors.white,
  },
  heroUnit: {
    fontSize: fontSize.lg + 1,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.82)',
    marginLeft: 8,
    marginBottom: 8,
    letterSpacing: 0.6,
  },
  heroLabel: { fontSize: fontSize.md - 1, color: 'rgba(255, 255, 255, 0.82)', marginTop: 2 },
  heroChips: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg - 2 },
  heroChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  heroChipText: { fontSize: fontSize.sm, color: colors.white, fontWeight: '600' },
  statRow: { flexDirection: 'row', gap: spacing.md - 2, marginTop: spacing.md },
  statTile: {
    flex: 1,
    backgroundColor: colors.panel,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    ...shadows.soft,
  },
  statIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: fontSize.xl + 2,
    fontWeight: '700',
    color: colors.ink,
    marginTop: spacing.sm,
    letterSpacing: -0.4,
  },
  statLabel: {
    fontSize: fontSize.xs - 1,
    fontWeight: '600',
    color: colors.muted,
    marginTop: 1,
    textAlign: 'center',
  },
  periodeCard: { marginTop: spacing.lg, padding: spacing.lg },
  periodeHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  periodeIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.tealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodeBody: { flex: 1 },
  periodeLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  periodeValue: { fontSize: fontSize.lg, fontWeight: '700', color: colors.ink, marginTop: 1 },
  periodeStatus: {
    fontSize: fontSize.sm,
    color: colors.muted,
    lineHeight: 18,
    marginTop: spacing.sm,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    marginTop: spacing.md,
  },
  toggleOpen: { backgroundColor: colors.tealSoft },
  toggleClose: { backgroundColor: colors.dangerSoft },
  toggleText: { fontSize: fontSize.md, fontWeight: '700' },
  profilCard: { marginTop: spacing.lg, padding: spacing.lg },
  profilHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.tealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: fontSize.md, fontWeight: '700', color: colors.tealDeep },
  profilBody: { flex: 1 },
  profilName: { fontSize: fontSize.lg, fontWeight: '700', color: colors.ink },
  profilMeta: { fontSize: fontSize.sm, color: colors.muted, marginTop: 1 },
  semesterBadge: {
    backgroundColor: colors.ink,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  semesterText: { fontSize: fontSize.xs, fontWeight: '700', color: colors.panel },
  infoLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 5,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.04)',
  },
  infoLabel: { fontSize: fontSize.xs, fontWeight: '700', color: colors.muted, width: 64 },
  infoValue: { flex: 1, fontSize: fontSize.sm, color: colors.ink },
  krsStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  statusBadge: { borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 4 },
  statusText: { fontSize: fontSize.xs - 1, fontWeight: '700' },
  krsSks: { fontSize: fontSize.sm, fontWeight: '600', color: colors.muted },
  krsCatatan: { fontSize: fontSize.sm, color: colors.danger, marginTop: spacing.xs },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    backgroundColor: colors.tealSoft,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    marginTop: spacing.md,
  },
  linkText: { fontSize: fontSize.sm + 1, fontWeight: '700', color: colors.tealDeep },
  notifCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
    padding: spacing.md,
  },
  notifText: { flex: 1, fontSize: fontSize.sm, color: colors.ink, fontWeight: '600' },
});
