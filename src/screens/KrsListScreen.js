import React, { useCallback, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import Card from '../components/Card';
import ScreenHeader from '../components/ScreenHeader';
import StateView from '../components/StateView';
import { deleteKrs, getKrsList } from '../api/krs';
import { getMahasiswaDetail } from '../api/mahasiswa';
import { getPengaturan } from '../api/pengaturan';
import { getPeriodeList } from '../api/periode';
import { useAuth } from '../context/AuthContext';
import { colors, fontSize, radius, spacing } from '../theme';
import { buildKrsHtml, sharePdf } from '../utils/pdf';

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

export default function KrsListScreen({ navigation }) {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const [items, setItems] = useState([]);
  const [periodeAktif, setPeriodeAktif] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [printingId, setPrintingId] = useState(null);
  const [error, setError] = useState('');
  const requestRef = useRef(0);
  const hasLoadedRef = useRef(false);

  const load = useCallback(
    async (mode = 'focus') => {
      const requestId = ++requestRef.current;
      if (mode === 'refresh') {
        setRefreshing(true);
      } else if (!hasLoadedRef.current) {
        setLoading(true);
      }
      setError('');
      try {
        const [krsResult, periodeResult] = await Promise.all([
          getKrsList(),
          getPeriodeList(),
        ]);
        if (requestId !== requestRef.current) {
          return;
        }
        setItems(Array.isArray(krsResult.data?.items) ? krsResult.data.items : []);
        setPeriodeAktif((periodeResult.data || []).find((periode) => periode.is_aktif) || null);
        hasLoadedRef.current = true;
      } catch (err) {
        if (requestId === requestRef.current) {
          setError(err.message || 'Tidak dapat terhubung ke server');
        }
      } finally {
        if (requestId === requestRef.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    []
  );

  useFocusEffect(
    useCallback(() => {
      load('focus');
      return () => {
        requestRef.current += 1;
      };
    }, [load])
  );

  const handlePrint = async (item) => {
    if (printingId) {
      return;
    }
    setPrintingId(item.id);
    try {
      const [detailResult, settingsResult] = await Promise.all([
        getMahasiswaDetail(item.nim),
        getPengaturan(),
      ]);
      await sharePdf(
        buildKrsHtml({
          profil: detailResult.data,
          pengajuan: item,
          settings: settingsResult.data || {},
        })
      );
    } catch (err) {
      Alert.alert('Gagal Mencetak', err.message || 'PDF gagal dibuat');
    } finally {
      setPrintingId(null);
    }
  };

  const confirmDelete = (item) => {
    Alert.alert('Hapus KRS', 'KRS yang dihapus tidak dapat dikembalikan.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            const result = await deleteKrs(item.id);
            Alert.alert('Berhasil', result.message);
            load('focus');
          } catch (err) {
            Alert.alert('Gagal Menghapus', err.message || 'KRS gagal dihapus');
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }) => (
    <Card style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(item.nama_mahasiswa || '?').slice(0, 2).toUpperCase()}</Text>
        </View>
        <View style={styles.studentBody}>
          <Text style={styles.studentName} numberOfLines={1}>{item.nama_mahasiswa}</Text>
          <Text style={styles.meta}>{item.nim} · {item.program_studi}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: `${STATUS_COLOR[item.status]}22` }]}>
          <Text style={[styles.statusText, { color: STATUS_COLOR[item.status] }]}>
            {STATUS_LABEL[item.status] || item.status}
          </Text>
        </View>
      </View>

      <Text style={styles.periode}>{item.tahun_akademik} · Semester {item.semester}</Text>

      {item.details.map((detail) => (
        <View key={detail.id} style={styles.courseRow}>
          <Text style={styles.courseCode}>{detail.kode_mk}</Text>
          <Text style={styles.courseName} numberOfLines={1}>{detail.nama_mk}</Text>
          <Text style={styles.courseSks}>{detail.sks} SKS</Text>
          <Text style={styles.courseNilai}>{detail.nilai_huruf || '-'}</Text>
        </View>
      ))}

      <Text style={styles.total}>Total {item.total_sks} SKS · {item.jumlah_mk} mata kuliah</Text>
      {item.catatan ? <Text style={styles.catatan}>Catatan admin: {item.catatan}</Text> : null}

      <View style={styles.actions}>
        {isAdmin ? (
          <Pressable style={styles.action} onPress={() => navigation.navigate('KrsDetail', { item })}>
            <Ionicons name="settings-outline" size={16} color={colors.tealDeep} />
            <Text style={styles.actionText}>Kelola</Text>
          </Pressable>
        ) : (
          <>
            {item.status !== 'terverifikasi' ? (
              <>
                <Pressable
                  style={styles.action}
                  onPress={() => navigation.navigate('KrsForm', { mode: 'edit', item })}
                >
                  <Ionicons name="create-outline" size={16} color={colors.tealDeep} />
                  <Text style={styles.actionText}>Ubah</Text>
                </Pressable>
                <Pressable style={[styles.action, styles.danger]} onPress={() => confirmDelete(item)}>
                  <Ionicons name="trash-outline" size={16} color={colors.danger} />
                  <Text style={[styles.actionText, { color: colors.danger }]}>Hapus</Text>
                </Pressable>
              </>
            ) : (
              <Pressable
                style={styles.action}
                onPress={() => handlePrint(item)}
                disabled={printingId === item.id}
              >
                <Ionicons name="print-outline" size={16} color={colors.tealDeep} />
                <Text style={styles.actionText}>
                  {printingId === item.id ? 'Membuat PDF...' : 'Cetak PDF'}
                </Text>
              </Pressable>
            )}
          </>
        )}
      </View>
    </Card>
  );

  const canCreate =
    !isAdmin &&
    periodeAktif?.krs_dibuka &&
    !items.some((item) => item.status === 'terverifikasi');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.headerArea}>
        <ScreenHeader
          eyebrow="Rencana Studi"
          title={isAdmin ? 'Verifikasi KRS' : 'KRS Saya'}
          actionIcon={canCreate ? 'add' : undefined}
          actionLabel="Isi KRS"
          onAction={canCreate ? () => navigation.navigate('KrsForm', { mode: 'create' }) : undefined}
        />
      </View>

      {loading ? (
        <StateView loading />
      ) : error ? (
        <StateView error={error} onRetry={() => load('focus')} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => load('refresh')}
              tintColor={colors.tealDeep}
              colors={[colors.tealDeep]}
            />
          }
          ListHeaderComponent={
            <View style={styles.infoBanner}>
              <Ionicons
                name={periodeAktif?.krs_dibuka ? 'lock-open-outline' : 'lock-closed-outline'}
                size={18}
                color={periodeAktif?.krs_dibuka ? colors.tealDeep : colors.muted}
              />
              <Text style={styles.infoText}>
                {periodeAktif
                  ? `Periode ${periodeAktif.tahun_akademik} ${periodeAktif.semester}: pengisian KRS ${periodeAktif.krs_dibuka ? 'dibuka' : 'ditutup'}.`
                  : 'Belum ada periode akademik aktif.'}
              </Text>
            </View>
          }
          ListEmptyComponent={
            <StateView
              empty
              emptyTitle="Belum ada KRS"
              emptyText={isAdmin ? 'KRS dari mahasiswa akan muncul di sini.' : 'Isi KRS saat periode dibuka admin.'}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  headerArea: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg },
  listContent: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.panel,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  infoText: { flex: 1, fontSize: fontSize.sm, color: colors.muted, lineHeight: 17 },
  card: { padding: spacing.md + 2, marginBottom: spacing.md },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.tealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: fontSize.sm, fontWeight: '700', color: colors.tealDeep },
  studentBody: { flex: 1 },
  studentName: { fontSize: fontSize.md, fontWeight: '700', color: colors.ink },
  meta: { fontSize: fontSize.xs, color: colors.muted, marginTop: 1 },
  statusBadge: { borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 4 },
  statusText: { fontSize: fontSize.xs - 1, fontWeight: '700' },
  periode: { fontSize: fontSize.sm, fontWeight: '600', color: colors.tealDeep, marginTop: spacing.sm },
  courseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.04)',
  },
  courseCode: { fontSize: fontSize.xs, fontWeight: '700', color: colors.ink, width: 46 },
  courseName: { flex: 1, fontSize: fontSize.sm, color: colors.ink },
  courseSks: { fontSize: fontSize.xs, color: colors.muted },
  courseNilai: { fontSize: fontSize.xs, fontWeight: '700', color: colors.tealDeep, width: 22, textAlign: 'center' },
  total: { fontSize: fontSize.sm, fontWeight: '600', color: colors.muted, marginTop: spacing.sm },
  catatan: { fontSize: fontSize.sm, color: colors.danger, marginTop: 4 },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: colors.tealSoft,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  danger: { backgroundColor: colors.dangerSoft },
  actionText: { fontSize: fontSize.sm, fontWeight: '700', color: colors.tealDeep },
});
