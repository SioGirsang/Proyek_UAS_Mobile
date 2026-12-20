import React, { useCallback, useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import Card from '../components/Card';
import PrimaryButton from '../components/PrimaryButton';
import ScreenHeader from '../components/ScreenHeader';
import StateView from '../components/StateView';
import { getKhs } from '../api/khs';
import { getPengaturan } from '../api/pengaturan';
import { useAuth } from '../context/AuthContext';
import { colors, fontSize, radius, spacing } from '../theme';
import { buildKhsHtml, sharePdf } from '../utils/pdf';

export default function KhsScreen({ route }) {
  const { user } = useAuth();
  const nim = route?.params?.nim || (user.role === 'admin' ? '' : user.npm);
  const [data, setData] = useState(null);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(
    async (mode = 'focus') => {
      if (!nim) {
        setError('Pilih mahasiswa terlebih dahulu');
        setLoading(false);
        return;
      }
      if (mode === 'refresh') {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');
      try {
        const [khsResult, settingsResult] = await Promise.all([
          getKhs(nim),
          getPengaturan(),
        ]);
        setData(khsResult.data);
        setSettings(settingsResult.data || {});
      } catch (err) {
        setError(err.message || 'Tidak dapat memuat KHS');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [nim]
  );

  useEffect(() => {
    load();
  }, [load]);

  const handlePrint = async () => {
    if (!data || printing) {
      return;
    }
    setPrinting(true);
    try {
      await sharePdf(
        buildKhsHtml({
          profil: data.profil,
          semesters: data.semesters,
          ipk: data.ipk,
          settings,
        })
      );
    } catch (err) {
      Alert.alert('Gagal Mencetak', err.message || 'PDF gagal dibuat');
    } finally {
      setPrinting(false);
    }
  };

  if (loading && !data) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <StateView loading />
      </SafeAreaView>
    );
  }

  if (error && !data) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <StateView error={error} onRetry={load} />
      </SafeAreaView>
    );
  }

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
          />
        }
      >
        <ScreenHeader eyebrow="Hasil Studi" title="KHS" />

        {data?.profil ? (
          <Card style={styles.profileCard}>
            <Text style={styles.name}>{data.profil.nama}</Text>
            <Text style={styles.meta}>
              {data.profil.nim} · {data.profil.program_studi} · Kelas {data.profil.kelas}
            </Text>
            <Text style={styles.meta}>{data.profil.fakultas}</Text>
            <View style={styles.ipkRow}>
              <View>
                <Text style={styles.ipkLabel}>IPK</Text>
                <Text style={styles.ipkValue}>{data.ipk ?? '-'}</Text>
              </View>
              <View>
                <Text style={styles.ipkLabel}>Total SKS</Text>
                <Text style={styles.ipkValue}>{data.total_sks}</Text>
              </View>
            </View>
          </Card>
        ) : null}

        {(data?.semesters || []).length === 0 ? (
          <StateView
            compact
            empty
            emptyTitle="Belum ada nilai"
            emptyText="KHS muncul setelah KRS diverifikasi dan nilai diisi admin."
          />
        ) : (
          data.semesters.map((semester) => (
            <Card key={semester.id} style={styles.semesterCard}>
              <View style={styles.semesterHead}>
                <View>
                  <Text style={styles.semesterTitle}>
                    {semester.semester} {semester.tahun_akademik}
                  </Text>
                  <Text style={styles.semesterSub}>Semester ke-{semester.semester_ke}</Text>
                </View>
                <View style={styles.ipBadge}>
                  <Text style={styles.ipBadgeText}>IP {semester.ip ?? '-'}</Text>
                </View>
              </View>

              <View style={styles.tableHead}>
                <Text style={[styles.th, styles.colNo]}>No</Text>
                <Text style={[styles.th, styles.colKode]}>Kode</Text>
                <Text style={[styles.th, styles.colNama]}>Mata Kuliah</Text>
                <Text style={[styles.th, styles.colSks]}>SKS</Text>
                <Text style={[styles.th, styles.colNilai]}>HM</Text>
              </View>
              {semester.items.map((item, index) => (
                <View key={item.id} style={styles.tableRow}>
                  <Text style={[styles.td, styles.colNo]}>{index + 1}</Text>
                  <Text style={[styles.td, styles.colKode]}>{item.kode_mk}</Text>
                  <Text style={[styles.td, styles.colNama]} numberOfLines={2}>
                    {item.nama_mk}
                  </Text>
                  <Text style={[styles.td, styles.colSks]}>{item.sks}</Text>
                  <Text style={[styles.td, styles.colNilai]}>{item.nilai_huruf || '-'}</Text>
                </View>
              ))}
              <Text style={styles.semesterFooter}>
                Total {semester.total_sks} SKS · IPK {semester.ipk ?? '-'}
              </Text>
            </Card>
          ))
        )}

        <PrimaryButton
          title="Cetak PDF KHS"
          onPress={handlePrint}
          loading={printing}
          disabled={!data?.profil}
          style={styles.print}
        />
        <Text style={styles.note}>
          PDF memuat semua semester, kop Universitas Methodist Indonesia, barcode, serta tanda tangan dekan dan kaprodi.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.xxl },
  profileCard: { marginBottom: spacing.lg },
  name: { fontSize: fontSize.xl, fontWeight: '700', color: colors.ink },
  meta: { fontSize: fontSize.sm, color: colors.muted, marginTop: 2 },
  ipkRow: { flexDirection: 'row', gap: spacing.xxl, marginTop: spacing.md },
  ipkLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  ipkValue: { fontSize: fontSize.xl + 2, fontWeight: '700', color: colors.tealDeep },
  semesterCard: { marginBottom: spacing.md },
  semesterHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  semesterTitle: { fontSize: fontSize.md, fontWeight: '700', color: colors.ink },
  semesterSub: { fontSize: fontSize.sm, color: colors.muted, marginTop: 1 },
  ipBadge: {
    backgroundColor: colors.tealSoft,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  ipBadgeText: { fontSize: fontSize.sm, fontWeight: '700', color: colors.tealDeep },
  tableHead: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: 5,
    marginTop: spacing.xs,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.04)',
  },
  th: { fontSize: fontSize.xs, fontWeight: '700', color: colors.muted },
  td: { fontSize: fontSize.sm, color: colors.ink },
  colNo: { width: 24 },
  colKode: { width: 50 },
  colNama: { flex: 1, paddingRight: 4 },
  colSks: { width: 28, textAlign: 'center' },
  colNilai: { width: 28, textAlign: 'center' },
  semesterFooter: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.tealDeep,
    marginTop: spacing.sm,
    textAlign: 'right',
  },
  print: { marginTop: spacing.sm },
  note: {
    fontSize: fontSize.sm,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: spacing.md,
  },
});
