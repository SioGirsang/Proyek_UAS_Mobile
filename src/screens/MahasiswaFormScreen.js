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
import FormField, { SelectField } from '../components/FormField';
import PickerModal from '../components/PickerModal';
import PrimaryButton from '../components/PrimaryButton';
import RadioGroup from '../components/RadioGroup';
import ScreenHeader from '../components/ScreenHeader';
import StateView from '../components/StateView';
import {
  createMahasiswa,
  getMahasiswaDetail,
  updateMahasiswa,
} from '../api/mahasiswa';
import { PROGRAM_STUDI } from '../config';
import { colors, fontSize, radius, spacing } from '../theme';
import { validateMahasiswa } from '../utils/validators';

export default function MahasiswaFormScreen({ navigation, route }) {
  const mode = route.params?.mode === 'edit' ? 'edit' : 'create';
  const nimParam = route.params?.nim;
  const isEdit = mode === 'edit';

  const [values, setValues] = useState({
    nim: '',
    nama: '',
    gender: '',
    program_studi: '',
    ponsel: '',
  });
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);

  useEffect(() => {
    if (!isEdit) {
      return undefined;
    }
    let active = true;
    setLoading(true);
    setLoadError('');
    getMahasiswaDetail(nimParam)
      .then((result) => {
        if (!active) {
          return;
        }
        const data = result.data;
        setValues({
          nim: data.nim,
          nama: data.nama,
          gender: data.gender,
          program_studi: data.program_studi,
          ponsel: data.ponsel,
          kelas: data.kelas,
        });
      })
      .catch((error) => {
        if (active) {
          setLoadError(error.message || 'Tidak dapat memuat data mahasiswa');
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
  }, [isEdit, nimParam]);

  const setField = (key, value) => {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
    setGeneralError('');
  };

  const handleSubmit = async () => {
    if (saving) {
      return;
    }
    const validation = validateMahasiswa(values);
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      return;
    }

    setSaving(true);
    setGeneralError('');
    const payload = {
      nama: values.nama.trim(),
      gender: values.gender,
      program_studi: values.program_studi,
      ponsel: values.ponsel.trim(),
    };

    try {
      const result = isEdit
        ? await updateMahasiswa(nimParam, payload)
        : await createMahasiswa(payload);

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
            title={isEdit ? 'Edit Mahasiswa' : 'Tambah Mahasiswa'}
            onBack={() => navigation.goBack()}
          />
        </View>

        {loading ? (
          <StateView loading />
        ) : loadError ? (
          <StateView error={loadError} onRetry={() => navigation.replace('MahasiswaForm', { mode: 'edit', nim: nimParam })} />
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

              {isEdit ? (
                <>
                  <FormField
                    label="NIM"
                    value={values.nim}
                    editable={false}
                    error={errors.nim}
                  />
                  <View style={styles.lockedNote}>
                    <Ionicons name="lock-closed-outline" size={12} color={colors.muted} />
                    <Text style={styles.lockedText}>
                      NIM dan kelas {values.kelas || '-'} tidak dapat diubah.
                    </Text>
                  </View>
                </>
              ) : (
                <View style={styles.autoBox}>
                  <Ionicons name="information-circle-outline" size={16} color={colors.tealDeep} />
                  <Text style={styles.autoText}>
                    NIM, kelas, dan akun login (NPM = NIM) dibuat otomatis oleh sistem saat data
                    disimpan.
                  </Text>
                </View>
              )}

              <FormField
                label="Nama Lengkap"
                value={values.nama}
                onChangeText={(text) => setField('nama', text)}
                placeholder="Nama mahasiswa"
                autoCapitalize="words"
                error={errors.nama}
              />

              <RadioGroup
                label="Jenis Kelamin"
                value={values.gender}
                onChange={(value) => setField('gender', value)}
                error={errors.gender}
                options={[
                  { label: 'Laki-laki', value: 'L' },
                  { label: 'Perempuan', value: 'P' },
                ]}
              />

              {isEdit ? (
                <FormField
                  label="Program Studi"
                  value={values.program_studi}
                  editable={false}
                />
              ) : (
                <>
                  <SelectField
                    label="Program Studi"
                    value={values.program_studi}
                    placeholder="Pilih program studi"
                    onPress={() => setPickerVisible(true)}
                    error={errors.program_studi}
                  />
                  <Text style={styles.helper}>
                    Fakultas dan kelas ditentukan otomatis dari program studi yang dipilih.
                  </Text>
                </>
              )}

              <FormField
                label="Nomor Ponsel"
                value={values.ponsel}
                onChangeText={(text) => setField('ponsel', text)}
                placeholder="081234567890"
                keyboardType="phone-pad"
                error={errors.ponsel}
              />

              <PrimaryButton
                title={isEdit ? 'Simpan Perubahan' : 'Simpan Mahasiswa'}
                onPress={handleSubmit}
                loading={saving}
                style={styles.submit}
              />
            </Card>
          </ScrollView>
        )}
      </KeyboardAvoidingView>

      <PickerModal
        visible={pickerVisible}
        title="Pilih Program Studi"
        options={PROGRAM_STUDI.map((item) => ({ label: item, value: item }))}
        value={values.program_studi}
        onChange={(value) => setField('program_studi', value)}
        onClose={() => setPickerVisible(false)}
      />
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
  lockedNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: -spacing.sm,
    marginBottom: spacing.lg,
    marginLeft: 2,
  },
  lockedText: {
    fontSize: fontSize.sm,
    color: colors.muted,
  },
  autoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.tealSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  autoText: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.tealDeep,
    lineHeight: 17,
    fontWeight: '600',
  },
  helper: {
    fontSize: fontSize.sm,
    color: colors.muted,
    marginTop: -spacing.sm,
    marginBottom: spacing.lg,
    marginLeft: 2,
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