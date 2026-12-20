import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Card from '../components/Card';
import FormField from '../components/FormField';
import PrimaryButton from '../components/PrimaryButton';
import ScreenHeader from '../components/ScreenHeader';
import StateView from '../components/StateView';
import { getPengaturan, updatePengaturan } from '../api/pengaturan';
import { colors, spacing } from '../theme';

export default function PengaturanScreen() {
  const [values, setValues] = useState({
    dekan_nama: '',
    dekan_nip: '',
    kaprodi_nama: '',
    kaprodi_nip: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getPengaturan();
      const data = result.data || {};
      setValues({
        dekan_nama: data.dekan_nama || '',
        dekan_nip: data.dekan_nip || '',
        kaprodi_nama: data.kaprodi_nama || '',
        kaprodi_nip: data.kaprodi_nip || '',
      });
    } catch (err) {
      setError(err.message || 'Tidak dapat memuat pengaturan');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const setField = (key, value) => setValues((prev) => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    if (saving) {
      return;
    }
    setSaving(true);
    try {
      const result = await updatePengaturan(values);
      Alert.alert('Berhasil', result.message);
    } catch (err) {
      Alert.alert('Gagal Menyimpan', err.message || 'Pengaturan gagal disimpan');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader eyebrow="Administrasi" title="Pengaturan Cetak" />
          {loading ? (
            <StateView loading />
          ) : error ? (
            <StateView error={error} onRetry={load} />
          ) : (
            <Card style={styles.card}>
              <FormField
                label="Nama Dekan"
                value={values.dekan_nama}
                onChangeText={(text) => setField('dekan_nama', text)}
                placeholder="Nama dekan"
              />
              <FormField
                label="NIP Dekan"
                value={values.dekan_nip}
                onChangeText={(text) => setField('dekan_nip', text)}
                placeholder="NIP. ..."
              />
              <FormField
                label="Nama Kaprodi"
                value={values.kaprodi_nama}
                onChangeText={(text) => setField('kaprodi_nama', text)}
                placeholder="Nama ketua program studi"
              />
              <FormField
                label="NIP Kaprodi"
                value={values.kaprodi_nip}
                onChangeText={(text) => setField('kaprodi_nip', text)}
                placeholder="NIP. ..."
              />
              <PrimaryButton title="Simpan Pengaturan" onPress={handleSave} loading={saving} />
            </Card>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.xxl },
  card: { padding: spacing.lg },
});
