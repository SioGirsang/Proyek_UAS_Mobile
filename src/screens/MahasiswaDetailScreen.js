import React, { useCallback, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import Card from '../components/Card';
import PrimaryButton from '../components/PrimaryButton';
import ScreenHeader from '../components/ScreenHeader';
import StateView from '../components/StateView';
import { deleteMahasiswa, getMahasiswaDetail } from '../api/mahasiswa';
import { colors, fontSize, radius, spacing } from '../theme';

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

export default function MahasiswaDetailScreen({ navigation, route }) {
  const { nim } = route.params;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const requestRef = useRef(0);

  const load = useCallback(async () => {
    const requestId = ++requestRef.current;
    setLoading(true);
    setError('');
    try {
      const result = await getMahasiswaDetail(nim);
      if (requestId !== requestRef.current) {
        return;
      }
      setData(result.data);
    } catch (err) {
      if (requestId !== requestRef.current) {
        return;
      }
      setError(err.message || 'Tidak dapat terhubung ke server');
    } finally {
      if (requestId === requestRef.current) {
        setLoading(false);
      }
    }
  }, [nim]);

  useFocusEffect(
    useCallback(() => {
      load();
      return () => {
        requestRef.current += 1;
      };
    }, [load])
  );

  const handleDelete = () => {
    Alert.alert(
      'Hapus Mahasiswa',
      'Menghapus mahasiswa ini juga akan menghapus seluruh data KRS miliknya. Tindakan ini tidak dapat dibatalkan.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              const result = await deleteMahasiswa(nim);
              Alert.alert('Berhasil', result.message, [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (err) {
              Alert.alert('Gagal Menghapus', err.message || 'Tidak dapat menghapus data');
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.headerArea}>
        <ScreenHeader
          eyebrow="Detail Mahasiswa"
          title="Data Mahasiswa"
          onBack={() => navigation.goBack()}
          actionIcon={data ? 'create-outline' : undefined}
          actionLabel="Ubah mahasiswa"
          actionVariant="primary"
          onAction={() =>
            navigation.navigate('MahasiswaForm', { mode: 'edit', nim: data.nim })
          }
        />
      </View>

      {loading ? (
        <StateView loading />
      ) : error ? (
        <StateView error={error} onRetry={load} />
      ) : data ? (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Card style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initialsOf(data.nama)}</Text>
            </View>
            <Text style={styles.name}>{data.nama}</Text>
            <Text style={styles.nim}>{data.nim}</Text>
            <View style={styles.prodiBadge}>
              <Ionicons name="school-outline" size={13} color={colors.tealDeep} />
              <Text style={styles.prodiText}>
                {data.program_studi} ({data.jenjang})
              </Text>
            </View>
            <Text style={styles.fakultas}>{data.fakultas}</Text>
            <View style={styles.chipRow}>
              <View style={styles.chip}>
                <Text style={styles.chipText}>Kelas {data.kelas}</Text>
              </View>
              <View style={styles.chip}>
                <Text style={styles.chipText}>Semester {data.semester}</Text>
              </View>
              <View style={styles.chip}>
                <Text style={styles.chipText}>Angkatan {data.angkatan}</Text>
              </View>
            </View>

            <View style={styles.infoGrid}>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Jenis Kelamin</Text>
                <Text style={styles.infoValue}>
                  {data.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                </Text>
              </View>
              <View style={styles.infoDivider} />
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Ponsel</Text>
                <Text style={styles.infoValue}>{data.ponsel}</Text>
              </View>
            </View>
          </Card>

          <Card style={styles.summaryCard}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Total SKS</Text>
              <Text style={styles.summaryValue}>
                {data.krs.reduce((sum, item) => sum + Number(item.total_sks || 0), 0)}
              </Text>
              <Text style={styles.summaryUnit}>SKS terambil</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Pengajuan</Text>
              <Text style={styles.summaryValue}>{data.krs.length}</Text>
              <Text style={styles.summaryUnit}>entri KRS</Text>
            </View>
          </Card>

          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Daftar KRS</Text>
            <Text style={styles.sectionMeta}>{data.krs.length} entri</Text>
          </View>

          {data.krs.length === 0 ? (
            <StateView
              compact
              empty
              emptyTitle="Belum ada KRS"
              emptyText="Mahasiswa ini belum mengambil mata kuliah apa pun."
            />
          ) : (
            data.krs.map((item) => (
              <Card key={item.id} style={styles.krsCard}>
                <View style={styles.krsTop}>
                  <View style={styles.codeBadge}>
                    <Text style={styles.codeText}>{item.tahun_akademik}</Text>
                  </View>
                  <View
                    style={[
                      styles.sksBadge,
                      { backgroundColor: `${STATUS_COLOR[item.status]}22` },
                    ]}
                  >
                    <Text style={[styles.sksBadgeText, { color: STATUS_COLOR[item.status] }]}>
                      {STATUS_LABEL[item.status] || item.status}
                    </Text>
                  </View>
                </View>
                <Text style={styles.krsName}>Semester {item.semester}</Text>
                <View style={styles.krsMetaRow}>
                  <Ionicons name="book-outline" size={12} color={colors.muted} />
                  <Text style={styles.krsMeta}>
                    {item.jumlah_mk} mata kuliah · {item.total_sks} SKS
                  </Text>
                </View>
                {item.catatan ? (
                  <Text style={styles.krsCatatan}>Catatan admin: {item.catatan}</Text>
                ) : null}
              </Card>
            ))
          )}

          <PrimaryButton
            title="Lihat & Cetak KHS"
            onPress={() => navigation.navigate('Khs', { nim: data.nim })}
            style={styles.khsButton}
          />

          <PrimaryButton
            title="Hapus Mahasiswa"
            variant="danger"
            onPress={handleDelete}
            loading={deleting}
            style={styles.deleteButton}
          />
        </ScrollView>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  headerArea: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: colors.tealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 30,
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
  nim: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.muted,
    marginTop: 3,
    letterSpacing: 0.3,
  },
  prodiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.tealSoft,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.pill,
    marginTop: spacing.md,
  },
  prodiText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.tealDeep,
  },
  fakultas: {
    fontSize: fontSize.sm,
    color: colors.muted,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  chip: {
    backgroundColor: colors.inset,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  chipText: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.muted,
  },
  infoGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  infoItem: {
    flex: 1,
    alignItems: 'center',
  },
  infoDivider: {
    width: 1,
    height: 34,
    backgroundColor: colors.border,
  },
  infoLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  infoValue: {
    fontSize: fontSize.md + 1,
    fontWeight: '600',
    color: colors.ink,
    marginTop: 4,
    textAlign: 'center',
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
    backgroundColor: '#1a2238',
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    height: 58,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  summaryLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: 'rgba(255, 255, 255, 0.6)',
  },
  summaryValue: {
    fontSize: fontSize.display,
    fontWeight: '300',
    color: colors.white,
    marginTop: 2,
    letterSpacing: -1,
  },
  summaryUnit: {
    fontSize: fontSize.sm,
    color: 'rgba(255, 255, 255, 0.68)',
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xl + 2,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
  },
  sectionMeta: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.muted,
  },
  krsCard: {
    marginBottom: spacing.md - 2,
    padding: spacing.md + 2,
    borderRadius: radius.lg,
  },
  krsTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  codeBadge: {
    backgroundColor: colors.ink,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 6,
  },
  codeText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.panel,
    letterSpacing: 0.4,
  },
  sksBadge: {
    backgroundColor: colors.tealSoft,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 6,
  },
  sksBadgeText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.tealDeep,
  },
  krsName: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.ink,
    marginTop: spacing.sm + 2,
  },
  krsMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 5,
  },
  krsMeta: {
    fontSize: fontSize.sm,
    color: colors.muted,
  },
  deleteButton: {
    marginTop: spacing.md,
  },
  khsButton: {
    marginTop: spacing.xl,
  },
  krsCatatan: {
    fontSize: fontSize.sm,
    color: colors.danger,
    marginTop: spacing.xs,
  },
});