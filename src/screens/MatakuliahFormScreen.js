import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import Card from '../components/Card';
import FormField from '../components/FormField';
import PrimaryButton from '../components/PrimaryButton';
import ScreenHeader from '../components/ScreenHeader';
import StateView from '../components/StateView';
import {
  createMatakuliah,
  getMatakuliahDetail,
  updateMatakuliah,
} from '../api/matakuliah';
import { colors, fontSize, radius, spacing } from '../theme';
import { validateMatakuliah } from '../utils/validators';

export default function MatakuliahFormScreen({ navigation, route }) {
  const mode = route.params?.mode === 'edit' ? 'edit' : 'create';
  const idParam = route.params?.id;
  const isEdit = mode === 'edit';

  const [values, setValues] = useState({ kode_mk: '', nama_mk: '', sks: '' });
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) {
      return undefined;
    }
    let active = true;
    setLoading(true);
    setLoadError('');
    getMatakuliahDetail(idParam)
      .then((result) => {
        if (!active) {
          return;
        }
        const data = result.data;
        setValues({
          kode_mk: data.kode_mk,
          nama_mk: data.nama_mk,
          sks: String(data.sks),
        });
      })
      .catch((error) => {
        if (active) {
          setLoadError(error.message || 'Tidak dapat memuat data mata kuliah');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isEdit, idParam]);

  const setField = (key, value) => {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
    setGeneralError('');
  };

  const handleSubmit = async () => {
    if (saving) {
      return;
    }
    const validation = validateMatakuliah(values);
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      return;
    }

    setSaving(true);
    setGeneralError('');
    const payload = {
      kode_mk: values.kode_mk.trim(),
      nama_mk: values.nama_mk.trim(),
      sks: Number(values.sks),
    };

    try {
      const result = isEdit
        ? await updateMatakuliah(idParam, payload)
        : await createMatakuliah(payload);

      Alert.alert('Berhasil', result.message, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      if (error.errors) {
        setErrors(error.errors);
      } else {
        setGeneralError(error.message || 'Terjadi kesalahan. Coba lagi.');
      }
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
        <View style={styles.headerArea}>
          <ScreenHeader
            eyebrow={isEdit ? 'Ubah Data' : 'Data Baru'}
            title={isEdit ? 'Edit Mata Kuliah' : 'Tambah Mata Kuliah'}
            onBack={() => navigation.goBack()}
          />
        </View>

        {loading ? (
          <StateView loading />
        ) : loadError ? (
          <StateView
            error={loadError}
            onRetry={() =>
              navigation.replace('MatakuliahForm', { mode: 'edit', id: idParam })
            }
          />
        ) : (
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Card style={styles.formCard}>
              {generalError ? (
                <View style={styles.errorBanner}>
                  <Ionicons name="alert-circle" size={18} color={colors.danger} />
                  <Text style={styles.errorBannerText}>{generalError}</Text>
                </View>
              ) : null}

              <FormField
                label="Kode Mata Kuliah"
                value={values.kode_mk}
                onChangeText={(text) => setField('kode_mk', text.toUpperCase())}
                placeholder="Contoh: IF101"
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={10}
                error={errors.kode_mk}
              />
              <FormField
                label="Nama Mata Kuliah"
                value={values.nama_mk}
                onChangeText={(text) => setField('nama_mk', text)}
                placeholder="Nama mata kuliah"
                autoCapitalize="words"
                error={errors.nama_mk}
              />
              <FormField
                label="Jumlah SKS"
                value={values.sks}
                onChangeText={(text) => setField('sks', text)}
                placeholder="1 sampai 6"
                keyboardType="number-pad"
                maxLength={2}
                error={errors.sks}
              />
              <View style={styles.helperRow}>
                <Ionicons name="information-circle-outline" size={13} color={colors.muted} />
                <Text style={styles.helperText}>SKS harus berupa bilangan bulat 1 sampai 6.</Text>
              </View>

              <PrimaryButton
                title={isEdit ? 'Simpan Perubahan' : 'Simpan Mata Kuliah'}
                onPress={handleSubmit}
                loading={saving}
                style={styles.submit}
              />
            </Card>
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  flex: {
    flex: 1,
  },
  headerArea: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  formCard: {
    padding: spacing.lg + 2,
  },
  helperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: -spacing.sm,
    marginBottom: spacing.lg,
    marginLeft: 2,
  },
  helperText: {
    fontSize: fontSize.sm,
    color: colors.muted,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md + 2,
    marginBottom: spacing.lg,
  },
  errorBannerText: {
    flex: 1,
    fontSize: fontSize.md - 1,
    fontWeight: '600',
    color: colors.danger,
    lineHeight: 18,
  },
  submit: {
    marginTop: spacing.xs,
  },
});