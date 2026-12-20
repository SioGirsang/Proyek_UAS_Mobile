import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import Card from '../components/Card';
import FormField from '../components/FormField';
import PickerModal from '../components/PickerModal';
import PrimaryButton from '../components/PrimaryButton';
import ScreenHeader from '../components/ScreenHeader';
import StateView from '../components/StateView';
import { updateKrs } from '../api/krs';
import { getNilaiList, updateNilai } from '../api/nilai';
import { colors, fontSize, radius, spacing } from '../theme';

const NILAI_OPTIONS = ['A', 'B+', 'B', 'C+', 'C', 'D+', 'D', 'F'];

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

export default function KrsDetailScreen({ navigation, route }) {
  const item = route.params?.item;
  const [status, setStatus] = useState(item?.status || 'draft');
  const [catatan, setCatatan] = useState(item?.catatan || '');
  const [details, setDetails] = useState(
    Array.isArray(item?.details)
      ? item.details.map((detail) => ({ ...detail, nilai_huruf: detail.nilai_huruf || '' }))
      : []
  );
  const [pickerFor, setPickerFor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingNilaiId, setSavingNilaiId] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!item?.id) {
      setError('Data KRS tidak ditemukan');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const result = await getNilaiList(item.id);
      const items = Array.isArray(result.data?.items) ? result.data.items : [];
      setDetails(items.map((detail) => ({ ...detail, nilai_huruf: detail.nilai_huruf || '' })));
    } catch (err) {
      setError(err.message || 'Tidak dapat memuat data KRS');
    } finally {
      setLoading(false);
    }
  }, [item]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatus = (nextStatus) => {
    if (saving) {
      return;
    }
    if (nextStatus === 'ditolak' && catatan.trim() === '') {
      Alert.alert('Catatan Diperlukan', 'Isi catatan alasan penolakan KRS.');
      return;
    }
    Alert.alert(
      nextStatus === 'terverifikasi' ? 'Verifikasi KRS' : 'Tolak KRS',
      nextStatus === 'terverifikasi'
        ? 'KRS akan diverifikasi dan dapat dicetak mahasiswa.'
        : 'KRS akan ditolak dan dapat diajukan ulang mahasiswa.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: nextStatus === 'terverifikasi' ? 'Verifikasi' : 'Tolak',
          style: nextStatus === 'ditolak' ? 'destructive' : 'default',
          onPress: async () => {
            setSaving(true);
            try {
              const result = await updateKrs(item.id, {
                status: nextStatus,
                catatan: catatan.trim(),
              });
              setStatus(nextStatus);
              Alert.alert('Berhasil', result.message, [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (err) {
              Alert.alert('Gagal', err.message || 'Status KRS gagal disimpan');
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  };

  const handleNilai = async (value) => {
    const detail = pickerFor;
    setPickerFor(null);
    if (!detail || detail.nilai_huruf === value) {
      return;
    }
    setSavingNilaiId(detail.id);
    try {
      const result = await updateNilai(detail.id, value);
      setDetails((prev) =>
        prev.map((row) =>
          row.id === detail.id
            ? {
                ...row,
                nilai_huruf: result.data?.nilai_huruf || '',
                nilai_angka: result.data?.nilai_angka ?? null,
              }
            : row
        )
      );
    } catch (err) {
      Alert.alert('Gagal Menyimpan Nilai', err.message || 'Nilai gagal disimpan');
    } finally {
      setSavingNilaiId(null);
    }
  };

  if (!item) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <StateView error="Data KRS tidak ditemukan" onRetry={() => navigation.goBack()} />
      </SafeAreaView>
    );
  }

  const totalSks = details.reduce((sum, detail) => sum + Number(detail.sks || 0), 0);
  const nilaiPickerOptions = [
    { label: 'Belum dinilai', value: '', subtitle: 'Tampil sebagai -' },
    ...NILAI_OPTIONS.map((nilai) => ({ label: nilai, value: nilai })),
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.headerArea}>
          <ScreenHeader
            eyebrow="Verifikasi KRS"
            title="Detail Pengajuan"
            onBack={() => navigation.goBack()}
          />
        </View>

        {loading ? (
          <StateView loading />
        ) : error ? (
          <StateView error={error} onRetry={load} />
        ) : (
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <Card style={styles.card}>
              <View style={styles.topRow}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {(item.nama_mahasiswa || '?').slice(0, 2).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.topBody}>
                  <Text style={styles.name} numberOfLines={1}>{item.nama_mahasiswa}</Text>
                  <Text style={styles.meta}>{item.nim} · {item.program_studi}</Text>
                  <Text style={styles.meta}>{item.tahun_akademik} · Semester {item.semester}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: `${STATUS_COLOR[status]}22` }]}>
                  <Text style={[styles.statusText, { color: STATUS_COLOR[status] }]}>
                    {STATUS_LABEL[status] || status}
                  </Text>
                </View>
              </View>
              <Text style={styles.total}>{details.length} mata kuliah · {totalSks} SKS</Text>
            </Card>

            <Text style={styles.sectionTitle}>Mata Kuliah dan Nilai</Text>
            <Card style={styles.card}>
              {details.length === 0 ? (
                <Text style={styles.empty}>Belum ada mata kuliah pada KRS ini.</Text>
              ) : (
                details.map((detail) => (
                  <View key={detail.id} style={styles.courseRow}>
                    <View style={styles.courseBody}>
                      <Text style={styles.courseCode}>{detail.kode_mk}</Text>
                      <Text style={styles.courseName} numberOfLines={2}>{detail.nama_mk}</Text>
                      <Text style={styles.courseSks}>{detail.sks} SKS</Text>
                    </View>
                    <Pressable
                      onPress={() => setPickerFor(detail)}
                      disabled={status !== 'terverifikasi' || savingNilaiId === detail.id}
                      style={({ pressed }) => [
                        styles.nilaiButton,
                        status !== 'terverifikasi' && styles.nilaiDisabled,
                        pressed && styles.pressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={`Nilai ${detail.nama_mk}`}
                    >
                      <Text style={styles.nilaiText}>
                        {savingNilaiId === detail.id ? '...' : detail.nilai_huruf || '-'}
                      </Text>
                      {status === 'terverifikasi' ? (
                        <Ionicons name="chevron-down" size={13} color={colors.tealDeep} />
                      ) : null}
                    </Pressable>
                  </View>
                ))
              )}
              {status !== 'terverifikasi' ? (
                <Text style={styles.helper}>
                  Verifikasi KRS terlebih dahulu sebelum mengisi nilai.
                </Text>
              ) : null}
            </Card>

            {status === 'menunggu' ? (
              <Card style={styles.card}>
                <FormField
                  label="Catatan (wajib saat menolak)"
                  value={catatan}
                  onChangeText={setCatatan}
                  placeholder="Alasan penolakan atau catatan verifikasi"
                  multiline
                />
                <PrimaryButton
                  title="Verifikasi KRS"
                  onPress={() => handleStatus('terverifikasi')}
                  loading={saving}
                  style={styles.verify}
                />
                <PrimaryButton
                  title="Tolak KRS"
                  variant="danger"
                  onPress={() => handleStatus('ditolak')}
                  disabled={saving}
                  style={styles.reject}
                />
              </Card>
            ) : null}

            {status === 'ditolak' && item.catatan ? (
              <Card style={styles.card}>
                <Text style={styles.sectionTitle}>Catatan Penolakan</Text>
                <Text style={styles.catatan}>{item.catatan}</Text>
              </Card>
            ) : null}
          </ScrollView>
        )}
      </KeyboardAvoidingView>

      <PickerModal
        visible={pickerFor !== null}
        title={`Nilai ${pickerFor?.nama_mk || ''}`}
        options={nilaiPickerOptions}
        value={pickerFor?.nilai_huruf || ''}
        onChange={handleNilai}
        onClose={() => setPickerFor(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  headerArea: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg },
  content: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl },
  card: { padding: spacing.lg, marginBottom: spacing.md },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.tealSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: fontSize.md, fontWeight: '700', color: colors.tealDeep },
  topBody: { flex: 1 },
  name: { fontSize: fontSize.lg, fontWeight: '700', color: colors.ink },
  meta: { fontSize: fontSize.sm, color: colors.muted, marginTop: 1 },
  statusBadge: {
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 4,
    maxWidth: 120,
  },
  statusText: { fontSize: fontSize.xs - 1, fontWeight: '700', textAlign: 'center' },
  total: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.tealDeep,
    marginTop: spacing.sm,
  },
  sectionTitle: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.ink,
    marginBottom: spacing.sm,
    marginTop: spacing.xs,
  },
  empty: { fontSize: fontSize.sm, color: colors.muted },
  courseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  courseBody: { flex: 1 },
  courseCode: { fontSize: fontSize.xs, fontWeight: '700', color: colors.tealDeep },
  courseName: { fontSize: fontSize.md, fontWeight: '600', color: colors.ink, marginTop: 1 },
  courseSks: { fontSize: fontSize.xs, color: colors.muted, marginTop: 1 },
  nilaiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minWidth: 56,
    justifyContent: 'center',
    backgroundColor: colors.tealSoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  nilaiDisabled: { backgroundColor: colors.inset },
  nilaiText: { fontSize: fontSize.md, fontWeight: '700', color: colors.tealDeep },
  helper: {
    fontSize: fontSize.sm,
    color: colors.muted,
    marginTop: spacing.sm,
    lineHeight: 17,
  },
  verify: { marginTop: spacing.xs },
  reject: { marginTop: spacing.sm },
  catatan: { fontSize: fontSize.md, color: colors.danger, lineHeight: 20 },
  pressed: { opacity: 0.8 },
});
