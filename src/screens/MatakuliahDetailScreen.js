import React, { useCallback, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import Card from '../components/Card';
import PrimaryButton from '../components/PrimaryButton';
import ScreenHeader from '../components/ScreenHeader';
import StateView from '../components/StateView';
import { deleteMatakuliah, getMatakuliahDetail } from '../api/matakuliah';
import { colors, fontSize, radius, spacing } from '../theme';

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

export default function MatakuliahDetailScreen({ navigation, route }) {
  const { id } = route.params;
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
      const result = await getMatakuliahDetail(id);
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
  }, [id]);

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
      'Hapus Mata Kuliah',
      'Mata kuliah yang sudah dipakai pada KRS tidak dapat dihapus. Yakin ingin menghapus mata kuliah ini?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              const result = await deleteMatakuliah(id);
              Alert.alert('Berhasil', result.message, [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (err) {
              Alert.alert('Tidak Dapat Dihapus', err.message || 'Mata kuliah gagal dihapus');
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
          eyebrow="Detail Mata Kuliah"
          title="Data Mata Kuliah"
          onBack={() => navigation.goBack()}
          actionIcon={data ? 'create-outline' : undefined}
          actionLabel="Ubah mata kuliah"
          onAction={() =>
            navigation.navigate('MatakuliahForm', { mode: 'edit', id: data.id_matakuliah })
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
          <Card style={styles.heroCard}>
            <View style={styles.iconWrap}>
              <Ionicons name="book" size={30} color={colors.tealDeep} />
            </View>
            <View style={styles.codeBadge}>
              <Text style={styles.codeText}>{data.kode_mk}</Text>
            </View>
            <Text style={styles.name}>{data.nama_mk}</Text>
            <View style={styles.sksPill}>
              <Text style={styles.sksText}>{data.sks} SKS</Text>
            </View>
          </Card>

          <Card style={styles.summaryCard}>
            <View style={styles.summaryIcon}>
              <Ionicons name="people-outline" size={22} color={colors.tealDeep} />
            </View>
            <View style={styles.summaryBody}>
              <Text style={styles.summaryLabel}>Peserta KRS</Text>
              <Text style={styles.summaryValue}>{data.jumlah_peserta} mahasiswa</Text>
            </View>
          </Card>

          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Mahasiswa Peserta</Text>
            <Text style={styles.sectionMeta}>{data.jumlah_peserta} peserta</Text>
          </View>

          {data.peserta.length === 0 ? (
            <StateView
              compact
              empty
              emptyTitle="Belum ada peserta"
              emptyText="Belum ada mahasiswa yang mengambil mata kuliah ini."
            />
          ) : (
            data.peserta.map((item) => (
              <Card key={item.id} style={styles.pesertaCard}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initialsOf(item.nama)}</Text>
                </View>
                <View style={styles.pesertaBody}>
                  <Text style={styles.pesertaName} numberOfLines={1}>
                    {item.nama}
                  </Text>
                  <Text style={styles.pesertaMeta}>
                    {item.nim} · {item.program_studi}
                  </Text>
                  <View style={styles.periodRow}>
                    <Ionicons name="calendar-outline" size={11} color={colors.muted} />
                    <Text style={styles.periodText}>
                      {item.semester} · {item.tahun_akademik}
                    </Text>
                  </View>
                </View>
              </Card>
            ))
          )}

          <PrimaryButton
            title="Hapus Mata Kuliah"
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
  heroCard: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.tealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeBadge: {
    backgroundColor: colors.ink,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 7,
    marginTop: spacing.lg,
  },
  codeText: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: colors.panel,
  },
  name: {
    fontSize: fontSize.xl + 1,
    fontWeight: '700',
    color: colors.ink,
    textAlign: 'center',
    marginTop: spacing.md,
    lineHeight: 26,
  },
  sksPill: {
    backgroundColor: colors.tealSoft,
    paddingHorizontal: 13,
    paddingVertical: 5,
    borderRadius: radius.pill,
    marginTop: spacing.md,
  },
  sksText: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.tealDeep,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  summaryIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.tealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryBody: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  summaryValue: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.ink,
    marginTop: 1,
    letterSpacing: -0.3,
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
  pesertaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md + 2,
    marginBottom: spacing.md - 2,
    borderRadius: radius.lg,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.tealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.tealDeep,
  },
  pesertaBody: {
    flex: 1,
  },
  pesertaName: {
    fontSize: fontSize.md + 1,
    fontWeight: '700',
    color: colors.ink,
  },
  pesertaMeta: {
    fontSize: fontSize.sm,
    color: colors.muted,
    marginTop: 2,
  },
  periodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  periodText: {
    fontSize: fontSize.sm,
    color: colors.muted,
    fontWeight: '600',
  },
  deleteButton: {
    marginTop: spacing.xl,
  },
});