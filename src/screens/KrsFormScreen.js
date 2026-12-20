import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import PickerModal from '../components/PickerModal';
import PrimaryButton from '../components/PrimaryButton';
import ScreenHeader from '../components/ScreenHeader';
import StateView from '../components/StateView';
import { createKrs } from '../api/krs';
import { getMatakuliahList } from '../api/matakuliah';
import { getPeriodeList } from '../api/periode';
import { colors, fontSize, radius, spacing } from '../theme';

export default function KrsFormScreen({ navigation, route }) {
  const item = route.params?.item;
  const isEdit = route.params?.mode === 'edit';
  const [matakuliahList, setMatakuliahList] = useState([]);
  const [periodeAktif, setPeriodeAktif] = useState(null);
  const [selectedIds, setSelectedIds] = useState(
    Array.isArray(item?.details) ? item.details.map((detail) => detail.id_matakuliah) : []
  );
  const [pickerVisible, setPickerVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [matakuliahResult, periodeResult] = await Promise.all([
        getMatakuliahList(),
        getPeriodeList(),
      ]);
      setMatakuliahList(Array.isArray(matakuliahResult.data) ? matakuliahResult.data : []);
      const periods = periodeResult.data || [];
      setPeriodeAktif(periods.find((periode) => periode.is_aktif) || null);
    } catch (err) {
      setError(err.message || 'Tidak dapat memuat data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const selectedCourses = useMemo(
    () => matakuliahList.filter((course) => selectedIds.includes(course.id_matakuliah)),
    [matakuliahList, selectedIds]
  );
  const totalSks = selectedCourses.reduce((sum, course) => sum + Number(course.sks || 0), 0);

  const handleSubmit = async () => {
    if (saving) {
      return;
    }
    if (selectedIds.length === 0) {
      Alert.alert('Data Belum Lengkap', 'Pilih minimal satu mata kuliah.');
      return;
    }
    setSaving(true);
    try {
      const result = await createKrs({
        periode_id: item?.periode_id || periodeAktif?.id,
        matakuliah_ids: selectedIds,
      });
      Alert.alert('Berhasil', result.message, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert('Gagal Menyimpan', err.message || 'KRS gagal disimpan');
    } finally {
      setSaving(false);
    }
  };

  const options = matakuliahList.map((course) => ({
    label: `${course.kode_mk} · ${course.nama_mk}`,
    value: course.id_matakuliah,
    subtitle: `${course.sks} SKS`,
  }));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.headerArea}>
          <ScreenHeader
            eyebrow="Rencana Studi"
            title={isEdit ? 'Ubah KRS' : 'Isi KRS'}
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
              <View style={styles.periodeRow}>
                <Ionicons name="calendar-outline" size={18} color={colors.tealDeep} />
                <Text style={styles.periodeText}>
                  {periodeAktif
                    ? `${periodeAktif.tahun_akademik} · Semester ${periodeAktif.semester}`
                    : 'Belum ada periode aktif'}
                </Text>
              </View>
              {periodeAktif && !periodeAktif.krs_dibuka ? (
                <Text style={styles.warning}>Pengisian KRS sedang ditutup oleh admin.</Text>
              ) : null}

              <View style={styles.sectionHead}>
                <Text style={styles.label}>Mata Kuliah</Text>
                <Text style={styles.count}>{selectedCourses.length} dipilih · {totalSks} SKS</Text>
              </View>

              {selectedCourses.length === 0 ? (
                <View style={styles.empty}>
                  <Ionicons name="book-outline" size={18} color={colors.muted} />
                  <Text style={styles.emptyText}>Belum ada mata kuliah dipilih.</Text>
                </View>
              ) : (
                selectedCourses.map((course) => (
                  <View key={course.id_matakuliah} style={styles.courseItem}>
                    <View style={styles.courseCode}>
                      <Text style={styles.courseCodeText}>{course.kode_mk}</Text>
                    </View>
                    <View style={styles.courseBody}>
                      <Text style={styles.courseName} numberOfLines={2}>{course.nama_mk}</Text>
                      <Text style={styles.courseSks}>{course.sks} SKS</Text>
                    </View>
                    <Pressable
                      onPress={() =>
                        setSelectedIds((prev) => prev.filter((id) => id !== course.id_matakuliah))
                      }
                      hitSlop={8}
                    >
                      <Ionicons name="close-circle" size={20} color={colors.muted} />
                    </Pressable>
                  </View>
                ))
              )}

              <Pressable style={styles.addButton} onPress={() => setPickerVisible(true)}>
                <Ionicons name="add-circle-outline" size={18} color={colors.tealDeep} />
                <Text style={styles.addText}>Pilih Mata Kuliah</Text>
              </Pressable>

              <PrimaryButton
                title={isEdit ? 'Ajukan Ulang KRS' : 'Ajukan KRS'}
                onPress={handleSubmit}
                loading={saving}
                disabled={periodeAktif ? !periodeAktif.krs_dibuka : false}
                style={styles.submit}
              />
              <Text style={styles.note}>
                KRS akan berstatus menunggu verifikasi admin sebelum dapat dicetak.
              </Text>
            </Card>
          </ScrollView>
        )}
      </KeyboardAvoidingView>

      <PickerModal
        visible={pickerVisible}
        title="Pilih Mata Kuliah"
        options={options}
        value={selectedIds}
        onChange={setSelectedIds}
        onClose={() => setPickerVisible(false)}
        multiple
        confirmLabel="Simpan Pilihan"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  headerArea: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg },
  content: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl },
  card: { padding: spacing.lg },
  periodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.tealSoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  periodeText: { flex: 1, fontSize: fontSize.sm, fontWeight: '600', color: colors.tealDeep },
  warning: { fontSize: fontSize.sm, color: colors.danger, marginTop: spacing.sm },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
    marginBottom: 6,
  },
  label: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  count: { fontSize: fontSize.sm, fontWeight: '600', color: colors.tealDeep },
  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.inset,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  emptyText: { fontSize: fontSize.sm, color: colors.muted },
  courseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.panel,
    borderRadius: radius.md,
    padding: spacing.sm + 2,
    marginBottom: spacing.xs,
  },
  courseCode: { backgroundColor: colors.ink, borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2 },
  courseCodeText: { fontSize: fontSize.xs - 1, fontWeight: '700', color: colors.panel },
  courseBody: { flex: 1 },
  courseName: { fontSize: fontSize.sm, fontWeight: '600', color: colors.ink },
  courseSks: { fontSize: fontSize.xs, color: colors.muted },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.tealSoft,
    borderWidth: 1,
    borderColor: colors.teal,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    marginTop: spacing.xs,
  },
  addText: { fontSize: fontSize.md, fontWeight: '700', color: colors.tealDeep },
  submit: { marginTop: spacing.lg },
  note: {
    fontSize: fontSize.sm,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 17,
    marginTop: spacing.sm,
  },
});
