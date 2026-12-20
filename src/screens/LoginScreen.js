import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import FormField from '../components/FormField';
import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import { colors, fontSize, radius, raisedCard, spacing } from '../theme';
import { validateLogin } from '../utils/validators';

export default function LoginScreen({ navigation, route }) {
  const { signIn } = useAuth();
  const notice = route.params?.notice;
  const [values, setValues] = useState({ nama: '', npm: '' });
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [loading, setLoading] = useState(false);

  const setField = (key, value) => {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
    setGeneralError('');
  };

  const handleSubmit = async () => {
    if (loading) {
      return;
    }
    const validation = validateLogin(values);
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      return;
    }

    setLoading(true);
    setGeneralError('');
    try {
      await signIn(values.nama.trim(), values.npm.trim().toUpperCase());
    } catch (error) {
      if (error.errors) {
        setErrors(error.errors);
      } else {
        setGeneralError(error.message || 'Terjadi kesalahan. Coba lagi.');
      }
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brand}>
            <View style={styles.logoWrap}>
              <Image source={require('../../assets/logo.png')} style={styles.logo} />
            </View>
            <Text style={styles.appName}>SIAKAD Mini</Text>
            <Text style={styles.tagline}>Sistem Informasi Akademik</Text>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Masuk ke Akun</Text>
            <Text style={styles.formSubtitle}>
              Masukkan nama dan NPM. NPM menjadi kata sandi akun Anda.
            </Text>

            {notice ? (
              <View style={styles.successBanner}>
                <Ionicons name="checkmark-circle" size={18} color={colors.tealDeep} />
                <Text style={styles.successText}>{notice}</Text>
              </View>
            ) : null}

            {generalError ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <Text style={styles.errorBannerText}>{generalError}</Text>
              </View>
            ) : null}

            <FormField
              label="Nama"
              value={values.nama}
              onChangeText={(text) => setField('nama', text)}
              placeholder="Nama lengkap"
              autoCapitalize="words"
              autoCorrect={false}
              textContentType="name"
              error={errors.nama}
            />
            <FormField
              label="NPM"
              value={values.npm}
              onChangeText={(text) => setField('npm', text.toUpperCase())}
              placeholder="Contoh: 2401010001 atau ADMIN1"
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={20}
              error={errors.npm}
            />

            <PrimaryButton
              title="Masuk"
              onPress={handleSubmit}
              loading={loading}
              style={styles.submit}
            />
          </View>
        </ScrollView>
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
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  brand: {
    alignItems: 'center',
  },
  logoWrap: {
    ...raisedCard,
    width: 108,
    height: 108,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 78,
    height: 78,
    borderRadius: 20,
  },
  appName: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: colors.ink,
    marginTop: spacing.lg + 2,
  },
  tagline: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.muted,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginTop: 5,
  },
  formCard: {
    ...raisedCard,
    padding: spacing.lg + 2,
    marginTop: spacing.xxl,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
  },
  formSubtitle: {
    fontSize: fontSize.md - 1,
    color: colors.muted,
    lineHeight: 18,
    marginTop: 4,
    marginBottom: spacing.lg,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.tealSoft,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md + 2,
    marginBottom: spacing.lg,
  },
  successText: {
    flex: 1,
    fontSize: fontSize.md - 1,
    fontWeight: '600',
    color: colors.tealDeep,
    lineHeight: 18,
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
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  footerText: {
    fontSize: fontSize.md,
    color: colors.muted,
  },
  footerLink: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.tealDeep,
    marginLeft: 6,
  },
});
